-- 001_base_data.sql
-- Starter data. Safe to run more than once (ON CONFLICT DO NOTHING).
-- Everything below the roles is SAMPLE data: the college name, term dates and divisions are
-- placeholders. Admin can edit them in the app later. Replace before a real pilot.

INSERT INTO roles (code) VALUES ('STUDENT'), ('TEACHER'), ('HOD'), ('ADMIN')
ON CONFLICT (code) DO NOTHING;

INSERT INTO institutions (name, code) VALUES ('Demo College (rename me)', 'DEMO')
ON CONFLICT (code) DO NOTHING;

DO $$
DECLARE
  inst uuid; dept uuid; prog uuid; ay uuid; sem_odd uuid; sem_even uuid;
  n int; sec text;
BEGIN
  SELECT id INTO inst FROM institutions WHERE code = 'DEMO';

  -- Business rule: minimum attendance 75% (confirmed by you).
  INSERT INTO institution_settings (institution_id, key, value)
  VALUES (inst, 'attendance_min_percent', '75')
  ON CONFLICT (institution_id, key) DO NOTHING;

  INSERT INTO departments (institution_id, name, code)
  VALUES (inst, 'Computer Applications', 'CA')
  ON CONFLICT (institution_id, code) DO NOTHING;
  SELECT id INTO dept FROM departments WHERE institution_id = inst AND code = 'CA';

  -- BCA, 3 years = 6 semesters (confirmed by you).
  INSERT INTO programs (institution_id, department_id, name, code, duration_semesters)
  VALUES (inst, dept, 'Bachelor of Computer Applications', 'BCA', 6)
  ON CONFLICT (institution_id, code) DO NOTHING;
  SELECT id INTO prog FROM programs WHERE institution_id = inst AND code = 'BCA';

  -- ASSUMPTION: term dates are approximate placeholders.
  INSERT INTO academic_years (institution_id, label, start_date, end_date)
  VALUES (inst, '2026-27', '2026-06-15', '2027-04-30')
  ON CONFLICT (institution_id, label) DO NOTHING;
  SELECT id INTO ay FROM academic_years WHERE institution_id = inst AND label = '2026-27';

  INSERT INTO semesters (institution_id, academic_year_id, name, start_date, end_date, is_current)
  VALUES (inst, ay, 'Odd term 2026-27 (Sem 1, 3, 5)',  '2026-06-15', '2026-11-30', false),
         (inst, ay, 'Even term 2026-27 (Sem 2, 4, 6)', '2026-12-01', '2027-04-30', true)
  ON CONFLICT (institution_id, academic_year_id, name) DO NOTHING;
  SELECT id INTO sem_even FROM semesters WHERE institution_id = inst AND academic_year_id = ay AND is_current;

  -- ASSUMPTION: divisions A and B. You have not told me the real divisions yet.
  FOREACH n IN ARRAY ARRAY[2, 4, 6] LOOP
    FOREACH sec IN ARRAY ARRAY['A', 'B'] LOOP
      INSERT INTO class_sections (institution_id, program_id, academic_year_id, semester_id, semester_no, section_name)
      VALUES (inst, prog, ay, sem_even, n, sec)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;
END $$;
