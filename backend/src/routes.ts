// routes.ts - the table of contents of the API. Each feature module mounts one router here.
// Later stages add: academic, subjects, attendance, assessments, assignments, events, ...
import { Router } from 'express';
import { pool } from './config/db';
import { authenticate } from './middleware/authenticate';
import { requireRole } from './middleware/authorize';
import { authRouter } from './modules/auth/auth.routes';

export const apiRouter = Router();

// Health check for Docker / uptime monitors. Also proves the database is reachable.
apiRouter.get('/health', async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok' });
});

apiRouter.use('/v1/auth', authRouter);

// Placeholder that proves RBAC works end to end; replaced by real admin routes in stage 4.
apiRouter.get('/v1/admin/ping', authenticate, requireRole('ADMIN'), (_req, res) => {
  res.json({ ok: true });
});
