-- 011_schema_hardening.sql
-- Adds missing query indexes, data-integrity checks, and tenant-isolation RLS policies
-- (non-breaking when app.current_institution_id is unset; strictly enforced when set).

-- 1. Missing performance indexes for common dashboard & roster queries
CREATE INDEX IF NOT EXISTS idx_enrollments_section
  ON student_enrollments (institution_id, class_section_id)
  WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_attendance_sessions_offering_date
  ON attendance_sessions (institution_id, course_offering_id, session_date DESC);

CREATE INDEX IF NOT EXISTS idx_submissions_enrollment
  ON submissions (institution_id, enrollment_id);

CREATE INDEX IF NOT EXISTS idx_study_materials_offering
  ON study_materials (institution_id, course_offering_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notices_feed
  ON notices (institution_id, created_at DESC);

-- 2. Parity & hygiene constraints
ALTER TABLE assessments
  ADD COLUMN IF NOT EXISTS locked_at timestamptz;

ALTER TABLE email_outbox
  DROP CONSTRAINT IF EXISTS chk_outbox_attempts_nonneg,
  ADD CONSTRAINT chk_outbox_attempts_nonneg CHECK (attempts >= 0);

ALTER TABLE import_batches
  DROP CONSTRAINT IF EXISTS chk_import_counts_nonneg,
  ADD CONSTRAINT chk_import_counts_nonneg CHECK (total_rows >= 0 AND error_rows >= 0 AND error_rows <= total_rows);

-- 3. Prevent lowering assessments.max_marks below any already-entered mark
CREATE OR REPLACE FUNCTION prevent_invalid_max_marks_reduction() RETURNS trigger AS $$
DECLARE highest_mark numeric;
BEGIN
  IF NEW.max_marks < OLD.max_marks THEN
    SELECT max(marks_obtained) INTO highest_mark
    FROM marks
    WHERE institution_id = NEW.institution_id AND assessment_id = NEW.id;

    IF highest_mark IS NOT NULL AND highest_mark > NEW.max_marks THEN
      RAISE EXCEPTION 'Cannot lower max_marks to % because existing mark % exceeds it', NEW.max_marks, highest_mark
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_assessments_max_marks_guard ON assessments;
CREATE TRIGGER trg_assessments_max_marks_guard
  BEFORE UPDATE OF max_marks ON assessments
  FOR EACH ROW EXECUTE FUNCTION prevent_invalid_max_marks_reduction();

-- 4. Tenant-isolation helper & Row-Level Security (RLS) on core academic tables.
-- When the backend sets `SET LOCAL app.current_institution_id = '<uuid>'`, queries are
-- strictly scoped to that college. When unset (migrations, seeds, healthchecks), access is allowed.
CREATE OR REPLACE FUNCTION current_app_institution_id() RETURNS uuid AS $$
  SELECT NULLIF(current_setting('app.current_institution_id', true), '')::uuid;
$$ LANGUAGE sql STABLE;

DO $$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'departments', 'programs', 'academic_years', 'semesters', 'class_sections',
    'minor_tracks', 'subjects', 'student_profiles', 'faculty_profiles',
    'department_hod_assignments', 'student_enrollments', 'course_offerings',
    'course_offering_students', 'minor_selection_windows', 'student_minor_selections',
    'attendance_sessions', 'attendance_records', 'file_assets', 'assignments',
    'submissions', 'assessments', 'marks', 'study_materials', 'notices', 'events',
    'notifications', 'audit_logs', 'correction_requests', 'import_batches',
    'student_achievements'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_%I ON %I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_%1$I ON %1$I
       USING (current_app_institution_id() IS NULL OR institution_id = current_app_institution_id())
       WITH CHECK (current_app_institution_id() IS NULL OR institution_id = current_app_institution_id())',
      tbl
    );
  END LOOP;
END $$;
