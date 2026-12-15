-- 003_people_and_classes.sql
-- Students, faculty, HOD assignments, enrolments, course offerings and minor selection.

CREATE TABLE student_profiles (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  membership_id  uuid NOT NULL,
  admission_no   text NOT NULL,
  github_url     text,                       -- from the MVP plan's student profile
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, admission_no),
  UNIQUE (institution_id, membership_id),
  UNIQUE (institution_id, id),
  FOREIGN KEY (institution_id, membership_id) REFERENCES institution_memberships (institution_id, id)
);

CREATE TABLE faculty_profiles (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  membership_id  uuid NOT NULL,
  staff_code     text NOT NULL,
  department_id  uuid,                       -- the teacher's home department
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, staff_code),
  UNIQUE (institution_id, membership_id),
  UNIQUE (institution_id, id),
  FOREIGN KEY (institution_id, membership_id) REFERENCES institution_memberships (institution_id, id),
  FOREIGN KEY (institution_id, department_id) REFERENCES departments (institution_id, id)
);

-- Which member is HOD of which department, with history (end_date NULL = current HOD).
CREATE TABLE department_hod_assignments (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  department_id  uuid NOT NULL,
  membership_id  uuid NOT NULL,
  start_date     date NOT NULL,
  end_date       date,
  created_at     timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date IS NULL OR end_date >= start_date),
  FOREIGN KEY (institution_id, department_id) REFERENCES departments (institution_id, id),
  FOREIGN KEY (institution_id, membership_id) REFERENCES institution_memberships (institution_id, id)
);
CREATE UNIQUE INDEX uq_one_current_hod ON department_hod_assignments (institution_id, department_id)
  WHERE end_date IS NULL;

-- A student in a class for one period. Attendance and marks point HERE (not at the profile),
-- so history stays correct when a student is promoted or changes division.
-- Division change = close the old row (status TRANSFERRED) and open a new one.
CREATE TABLE student_enrollments (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id     uuid NOT NULL REFERENCES institutions(id),
  student_profile_id uuid NOT NULL,
  class_section_id   uuid NOT NULL,
  roll_number        text NOT NULL,
  status             text NOT NULL DEFAULT 'ACTIVE'
                       CHECK (status IN ('ACTIVE','COMPLETED','TRANSFERRED','DROPPED')),
  start_date         date NOT NULL DEFAULT current_date,
  end_date           date,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date IS NULL OR end_date >= start_date),
  UNIQUE (institution_id, id),
  FOREIGN KEY (institution_id, student_profile_id) REFERENCES student_profiles (institution_id, id),
  FOREIGN KEY (institution_id, class_section_id) REFERENCES class_sections (institution_id, id)
);
-- A student has at most one ACTIVE enrolment, and a roll number is unique in an active division.
CREATE UNIQUE INDEX uq_one_active_enrollment ON student_enrollments (institution_id, student_profile_id)
  WHERE status = 'ACTIVE';
CREATE UNIQUE INDEX uq_active_roll_number ON student_enrollments (institution_id, class_section_id, roll_number)
  WHERE status = 'ACTIVE';

-- "Teacher X teaches subject Y". Two kinds:
--   CLASS  = a normal subject taught to one division (class_section_id is set).
--   ROSTER = a minor subject whose students come from several divisions; the students are
--            listed in course_offering_students below (class_section_id stays NULL).
CREATE TABLE course_offerings (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id       uuid NOT NULL REFERENCES institutions(id),
  offering_type        text NOT NULL DEFAULT 'CLASS' CHECK (offering_type IN ('CLASS','ROSTER')),
  class_section_id     uuid,
  subject_id           uuid NOT NULL,
  faculty_membership_id uuid NOT NULL,
  academic_year_id     uuid NOT NULL,
  semester_id          uuid NOT NULL,
  label                text,                         -- e.g. "Statistics Minor - Group 1" for rosters
  is_active            boolean NOT NULL DEFAULT true,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),
  CHECK ((offering_type = 'CLASS') = (class_section_id IS NOT NULL)),
  UNIQUE (institution_id, id),
  -- Child tables (sessions, assessments, assignments) use this to prove year + term match.
  UNIQUE (institution_id, id, academic_year_id, semester_id),
  FOREIGN KEY (institution_id, subject_id) REFERENCES subjects (institution_id, id),
  FOREIGN KEY (institution_id, faculty_membership_id) REFERENCES institution_memberships (institution_id, id),
  FOREIGN KEY (institution_id, academic_year_id, semester_id)
    REFERENCES semesters (institution_id, academic_year_id, id),
  -- For CLASS offerings the year and term must equal the division's own (skipped when NULL).
  FOREIGN KEY (institution_id, class_section_id, academic_year_id, semester_id)
    REFERENCES class_sections (institution_id, id, academic_year_id, semester_id)
);
CREATE UNIQUE INDEX uq_class_offering ON course_offerings (institution_id, class_section_id, subject_id)
  WHERE offering_type = 'CLASS';
CREATE INDEX idx_offerings_faculty ON course_offerings (institution_id, faculty_membership_id);

-- Roster for ROSTER offerings (minor subjects).
CREATE TABLE course_offering_students (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id     uuid NOT NULL REFERENCES institutions(id),
  course_offering_id uuid NOT NULL,
  enrollment_id      uuid NOT NULL,
  created_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, course_offering_id, enrollment_id),
  FOREIGN KEY (institution_id, course_offering_id) REFERENCES course_offerings (institution_id, id),
  FOREIGN KEY (institution_id, enrollment_id) REFERENCES student_enrollments (institution_id, id)
);

-- When students may choose their minor (set by Admin/HOD).
CREATE TABLE minor_selection_windows (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  program_id     uuid NOT NULL,
  opens_at       timestamptz NOT NULL,
  closes_at      timestamptz NOT NULL,
  created_by     uuid,
  created_at     timestamptz NOT NULL DEFAULT now(),
  CHECK (closes_at > opens_at),
  FOREIGN KEY (institution_id, program_id) REFERENCES programs (institution_id, id),
  FOREIGN KEY (institution_id, created_by) REFERENCES institution_memberships (institution_id, id)
);

-- Each student chooses ONE minor track for the whole course (all 6 semesters).
-- The UNIQUE constraint enforces "one minor per student". A change by Admin/HOD updates this
-- row and is recorded in audit_logs.
CREATE TABLE student_minor_selections (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id     uuid NOT NULL REFERENCES institutions(id),
  student_profile_id uuid NOT NULL,
  minor_track_id     uuid NOT NULL,
  selected_at        timestamptz NOT NULL DEFAULT now(),
  changed_by         uuid,
  UNIQUE (institution_id, student_profile_id),
  FOREIGN KEY (institution_id, student_profile_id) REFERENCES student_profiles (institution_id, id),
  FOREIGN KEY (institution_id, minor_track_id) REFERENCES minor_tracks (institution_id, id),
  FOREIGN KEY (institution_id, changed_by) REFERENCES institution_memberships (institution_id, id)
);

SELECT attach_updated_at_triggers();
