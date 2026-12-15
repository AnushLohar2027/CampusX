// auth.schema.ts - input rules for every auth endpoint (validated before any logic runs).
import { z } from 'zod';

const email = z.string().trim().toLowerCase().email().max(254);
const otp = z.string().regex(/^\d{6}$/, 'Code must be 6 digits');

// Password policy (NIST style): length matters more than symbols. 8 to 128 characters,
// and not one of the most common passwords.
const COMMON = new Set(['password', 'password1', '12345678', '123456789', '1234567890', 'qwertyuiop', '11111111', 'iloveyou']);
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .refine((p) => !COMMON.has(p.toLowerCase()), 'This password is too common');

export const loginSchema = z.object({ email, password: z.string().min(1).max(128) });
export const emailOnlySchema = z.object({ email });
export const otpLoginSchema = z.object({ email, code: otp });
export const resetPasswordSchema = z.object({ email, code: otp, newPassword: passwordSchema });
export const acceptInviteSchema = z.object({ email, code: otp, password: passwordSchema });
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1).max(128), newPassword: passwordSchema });
