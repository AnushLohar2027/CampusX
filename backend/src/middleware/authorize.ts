// authorize.ts - role check (RBAC). Use after authenticate:
//   router.get('/x', authenticate, requireRole('ADMIN', 'HOD'), handler)
// Role is only the first gate. Handlers must ALSO check scope (own class, own department)
// with modules/access/scope.service.ts, as the database PDF requires.
import type { RequestHandler } from 'express';
import type { Role } from '../modules/access/actor';
import { AppError } from '../lib/errors';

export const requireRole = (...allowed: Role[]): RequestHandler => (req, _res, next) => {
  const actor = req.actor;
  if (!actor) throw AppError.unauthorized();
  if (!actor.roles.some((r) => allowed.includes(r))) throw AppError.forbidden();
  next();
};
