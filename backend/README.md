# CampusX backend (Node.js + Express + TypeScript)

## Run (Windows, VS Code)
Stage 1 must be done first (Docker running, database set up). Then, in the repo root, make sure
`.env` contains the "Backend API" block from `.env.example` (copy the new lines in if your `.env` is older).

```powershell
cd backend
npm install
npm run seed:demo      # creates admin + demo hod/teacher/student (development only)
npm run dev            # API at http://localhost:4000, health: /api/health
npm test               # 24 tests against the real database; they remove their own data
```
Demo logins: `admin@campusx.local` (password from `.env`), and `hod@`, `teacher@`, `student@campusx.local` with `Demo@12345`.
OTP and reset emails appear in Mailpit at http://localhost:8025.

## Code layout (one folder per feature, each file has one job)
```
src/config/        env validation, database pool, SMTP
src/lib/           errors, crypto (Argon2id, OTP, token hashing)
src/middleware/    authenticate, authorize (roles), validate, rate limits, error handler
src/modules/
  auth/            routes -> controller -> service -> repository (+ schema, token service)
  access/          actor type + scope.service (can this teacher see THIS student?)
  audit/           audit log writer
  notifications/   email outbox + templates (reused by reminders in stage 7)
src/jobs/          background workers (email sender)
src/scripts/       seedUsers.ts
tests/             integration tests (real API, real database)
```
Rule for every future module: **routes** (URLs) -> **controller** (HTTP only) -> **service** (business rules) -> **repository** (SQL only).

## Endpoints (`/api/v1/auth`)
| Method + path | Purpose |
| --- | --- |
| POST `/login` | email + password |
| POST `/otp/request`, `/otp/verify` | sign in with a code emailed to you |
| POST `/forgot-password`, `/reset-password` | reset via emailed code |
| POST `/accept-invite` | first-time activation of an Admin-created account |
| POST `/refresh`, `/logout` | session handling (httpOnly cookie) |
| GET `/me`, POST `/change-password` | logged-in user |

Login returns `{ accessToken, user }`. The frontend sends `Authorization: Bearer <accessToken>` and calls `/refresh` when it gets a 401.

## Security behaviours (all covered by tests)
Argon2id passwords; same error for unknown email and wrong password; OTP stored as HMAC, single use, 10 minute expiry, 5 wrong guesses lock it; refresh tokens rotate and re-use revokes all sessions; reset signs out every device; roles are read from the database on every request, so deactivation is instant; IP rate limits on auth routes; helmet and CORS locked to `CLIENT_ORIGIN`.
