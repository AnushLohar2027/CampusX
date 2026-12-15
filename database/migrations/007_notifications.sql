-- 007_notifications.sql
-- In-app notifications plus an email outbox. Reminder jobs write rows here;
-- a worker sends the emails. The outbox means a failed email is retried, not lost.

CREATE TABLE notifications (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id          uuid NOT NULL REFERENCES institutions(id),
  recipient_membership_id uuid NOT NULL,        -- reminders go to each student individually
  type                    text NOT NULL CHECK (type IN
    ('ASSIGNMENT_DEADLINE','LOW_ATTENDANCE','NOTICE','EVENT','MARKS','CORRECTION','SYSTEM')),
  title                   text NOT NULL,
  body                    text,
  entity_type             text,
  entity_id               uuid,
  -- Stops the same reminder being created twice, e.g. 'deadline:<assignment_id>:24h'.
  dedupe_key              text,
  read_at                 timestamptz,
  created_at              timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, id),
  UNIQUE (institution_id, recipient_membership_id, dedupe_key),
  FOREIGN KEY (institution_id, recipient_membership_id)
    REFERENCES institution_memberships (institution_id, id)
);
CREATE INDEX idx_notifications_unread ON notifications (institution_id, recipient_membership_id, created_at DESC)
  WHERE read_at IS NULL;

CREATE TABLE email_outbox (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id  uuid REFERENCES institutions(id),   -- NULL for emails sent before login (OTP, reset)
  to_email        citext NOT NULL,
  subject         text NOT NULL,
  body_text       text NOT NULL,
  body_html       text,
  status          text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','SENT','FAILED')),
  attempts        smallint NOT NULL DEFAULT 0,
  last_error      text,
  send_after      timestamptz NOT NULL DEFAULT now(),
  sent_at         timestamptz,
  notification_id uuid REFERENCES notifications(id),
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_outbox_pending ON email_outbox (send_after) WHERE status = 'PENDING';

SELECT attach_updated_at_triggers();
