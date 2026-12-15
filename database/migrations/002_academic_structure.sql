-- 002_academic_structure.sql
-- The college's academic skeleton: departments, programmes (BCA), academic years,
-- semesters, divisions (class sections), subjects and minor-subject tracks.

CREATE TABLE departments (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  name           text NOT NULL,
  code           text NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, code),
  UNIQUE (institution_id, id)
);

CREATE TABLE programs (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id      uuid NOT NULL REFERENCES institutions(id),
  department_id       uuid NOT NULL,
  name                text NOT NULL,
  code                text NOT NULL,                 -- e.g. BCA
  duration_semesters  smallint NOT NULL DEFAULT 6 CHECK (duration_semesters > 0),
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, code),
  UNIQUE (institution_id, id),
  FOREIGN KEY (institution_id, department_id) REFERENCES departments (institution_id, id)
);

-- Example: label '2026-27'. History is kept; old years are never overwritten.
CREATE TABLE academic_years (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  label          text NOT NULL,
  start_date     date NOT NULL,
  end_date       date NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date > start_date),
  UNIQUE (institution_id, label),
  UNIQUE (institution_id, id)
);

-- A teaching term inside an academic year (e.g. "Odd term 2026-27" runs Sem 1, 3, 5).
-- Which programme semester (1 to 6) a class is in is stored on class_sections.semester_no.
CREATE TABLE semesters (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id   uuid NOT NULL REFERENCES institutions(id),
  academic_year_id uuid NOT NULL,
  name             text NOT NULL,
  start_date       date NOT NULL,
  end_date         date NOT NULL,
  is_current       boolean NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date > start_date),
  UNIQUE (institution_id, academic_year_id, name),
  UNIQUE (institution_id, id),
  UNIQUE (institution_id, academic_year_id, id),   -- lets child tables prove year and term match
  FOREIGN KEY (institution_id, academic_year_id) REFERENCES academic_years (institution_id, id)
);
-- Only one current term per college.
CREATE UNIQUE INDEX uq_semesters_one_current ON semesters (institution_id) WHERE is_current;

-- A division, e.g. "TYBCA A" = BCA + semester 5 + division A in a given term.
CREATE TABLE class_sections (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id   uuid NOT NULL REFERENCES institutions(id),
  program_id       uuid NOT NULL,
  academic_year_id uuid NOT NULL,
  semester_id      uuid NOT NULL,
  semester_no      smallint NOT NULL CHECK (semester_no BETWEEN 1 AND 12),
  -- Year of study derived from the semester number: Sem 1-2 = year 1, 3-4 = year 2, 5-6 = year 3.
  year_of_study    smallint GENERATED ALWAYS AS (((semester_no + 1) / 2)::smallint) STORED,
  section_name     text NOT NULL,                      -- A, B, C ... (Admin can add more)
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, program_id, semester_id, semester_no, section_name),
  UNIQUE (institution_id, id),
  UNIQUE (institution_id, id, academic_year_id, semester_id),
  FOREIGN KEY (institution_id, program_id) REFERENCES programs (institution_id, id),
  FOREIGN KEY (institution_id, academic_year_id, semester_id)
    REFERENCES semesters (institution_id, academic_year_id, id)
);

-- A minor subject "stream" (e.g. Statistics). A student picks ONE track and keeps it for all
-- 6 semesters. Each semester's paper of that track is a normal row in subjects below.
CREATE TABLE minor_tracks (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  program_id     uuid NOT NULL,
  name           text NOT NULL,
  code           text NOT NULL,
  is_active      boolean NOT NULL DEFAULT true,
  created_by     uuid,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, program_id, code),
  UNIQUE (institution_id, id),
  FOREIGN KEY (institution_id, program_id) REFERENCES programs (institution_id, id),
  FOREIGN KEY (institution_id, created_by) REFERENCES institution_memberships (institution_id, id)
);

-- Subject master list. Dynamic: Teacher, HOD and Admin can add rows (rules enforced in the backend).
CREATE TABLE subjects (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  department_id  uuid NOT NULL,
  code           text NOT NULL,
  name           text NOT NULL,
  subject_type   text NOT NULL DEFAULT 'MAJOR' CHECK (subject_type IN ('MAJOR','MINOR')),
  minor_track_id uuid,
  is_active      boolean NOT NULL DEFAULT true,
  created_by     uuid,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, code),
  UNIQUE (institution_id, id),
  FOREIGN KEY (institution_id, department_id) REFERENCES departments (institution_id, id),
  FOREIGN KEY (institution_id, minor_track_id) REFERENCES minor_tracks (institution_id, id),
  FOREIGN KEY (institution_id, created_by) REFERENCES institution_memberships (institution_id, id),
  -- A MINOR subject must belong to a track; a MAJOR subject must not.
  CHECK ((subject_type = 'MINOR') = (minor_track_id IS NOT NULL))
);

SELECT attach_updated_at_triggers();
