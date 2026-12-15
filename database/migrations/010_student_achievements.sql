-- 010_student_achievements.sql
-- Student profile entries (courses, hackathons, events, certificates, projects) with the
-- verification status from the MVP plan, so teachers/HOD can trust what students enter.

CREATE TABLE student_achievements (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id      uuid NOT NULL REFERENCES institutions(id),
  student_profile_id  uuid NOT NULL,
  category            text NOT NULL CHECK (category IN ('COURSE','HACKATHON','EVENT','CERTIFICATE','PROJECT')),
  title               text NOT NULL,
  issuer              text,
  achieved_on         date,
  proof_url           text,
  verification_status text NOT NULL DEFAULT 'SELF_DECLARED'
                        CHECK (verification_status IN ('SELF_DECLARED','VERIFIED','REJECTED')),
  verified_by         uuid,
  verified_at         timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  CHECK ((verification_status = 'SELF_DECLARED') = (verified_by IS NULL)),
  FOREIGN KEY (institution_id, student_profile_id) REFERENCES student_profiles (institution_id, id),
  FOREIGN KEY (institution_id, verified_by) REFERENCES institution_memberships (institution_id, id)
);
CREATE INDEX idx_achievements_student ON student_achievements (institution_id, student_profile_id);

SELECT attach_updated_at_triggers();
