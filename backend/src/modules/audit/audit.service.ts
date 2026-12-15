// audit.service.ts - writes the "who did what, when" trail (audit_logs table).
// Never put passwords, tokens or OTPs in oldData/newData.
import type { Db } from '../../config/db';

export interface AuditEvent {
  institutionId: string;
  actorMembershipId?: string | null; // null = done by the system
  action: string;                    // e.g. PASSWORD_RESET
  entityType: string;                // e.g. user
  entityId?: string | null;
  oldData?: unknown;
  newData?: unknown;
}

export async function writeAudit(db: Db, e: AuditEvent) {
  await db.query(
    `INSERT INTO audit_logs (institution_id, actor_membership_id, action, entity_type, entity_id, old_data, new_data)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      e.institutionId, e.actorMembershipId ?? null, e.action, e.entityType, e.entityId ?? null,
      e.oldData === undefined ? null : JSON.stringify(e.oldData),
      e.newData === undefined ? null : JSON.stringify(e.newData),
    ],
  );
}
