// email.templates.ts - the wording of auth emails. Plain text first (works everywhere).
import type { OtpPurpose } from '../auth/auth.repository';

const COPY: Record<OtpPurpose, { subject: string; intro: string }> = {
  LOGIN:          { subject: 'Your CampusX login code',       intro: 'Use this code to sign in to CampusX.' },
  PASSWORD_RESET: { subject: 'Reset your CampusX password',   intro: 'Use this code to reset your CampusX password.' },
  EMAIL_VERIFY:   { subject: 'Verify your CampusX email',     intro: 'Use this code to verify your email address.' },
  INVITE:         { subject: 'Your CampusX account is ready', intro: 'An account was created for you. Use this code to set your password and activate it.' },
};

export function otpEmail(purpose: OtpPurpose, name: string, code: string, validMinutes: number) {
  const { subject, intro } = COPY[purpose];
  const validity = validMinutes >= 120 ? `${Math.round(validMinutes / 60)} hours` : `${validMinutes} minutes`;
  const text =
    `Hello ${name},\n\n${intro}\n\n    ${code}\n\n` +
    `This code is valid for ${validity}. If you did not request it, you can ignore this email.\n` +
    `Never share this code with anyone, including CampusX staff.\n`;
  const html =
    `<p>Hello ${escapeHtml(name)},</p><p>${intro}</p>` +
    `<p style="font-size:28px;letter-spacing:6px;font-weight:bold">${code}</p>` +
    `<p>This code is valid for ${validity}. If you did not request it, ignore this email.<br>` +
    `Never share this code with anyone.</p>`;
  return { subject, text, html };
}

export const passwordChangedEmail = (name: string) => ({
  subject: 'Your CampusX password was changed',
  text: `Hello ${name},\n\nYour password was just changed and all other devices were signed out. ` +
        `If this was not you, contact your college admin immediately.\n`,
});

// User-controlled text (the name) must be escaped before going into HTML.
function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}
