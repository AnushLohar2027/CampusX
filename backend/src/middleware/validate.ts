// validate.ts - checks req.body against a zod schema before the controller runs.
// Controllers can then trust the data is the right shape and type.
import type { RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';
import { AppError } from '../lib/errors';

export const validateBody = (schema: ZodTypeAny): RequestHandler => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    throw AppError.badRequest('Please check the highlighted fields', details);
  }
  req.body = result.data; // replace with the cleaned, typed version
  next();
};
