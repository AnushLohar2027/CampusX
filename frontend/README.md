# CampusX Frontend (Stage 3)

Stack: Vite + React + TypeScript + Tailwind CSS + Lucide React.

## Run (Windows, VS Code)

```powershell
cd frontend
npm install
npm run dev
```

Opens at `http://localhost:5173`. API requests to `/api/*` proxy to `http://localhost:4000` (configured in `vite.config.ts`).

## Included in Stage 3
- **Stage 2 Auth Flows (`/api/v1/auth/*`)**: Password login, Email OTP request & verify, Forgot/Reset Password, Accept Invite, Change Password modal, in-memory `accessToken`, and automatic httpOnly cookie refresh (`/refresh`).
- **Instant Stage 3 UI Preview**: When the backend/database is not running, use the **Instant UI Design Preview** role launcher on the sign-in screen to inspect `STUDENT`, `TEACHER`, `HOD`, and `ADMIN` workspaces.
- **Dashboard Shell**: Collapsible icon/expanded left sidebar with live search and grouped sections, royal navy hero banner carousel, `Your Schedule` pastel header + vertical timeline stepper, right-rail stats & `Monthly | Leaderboard | Badges` tabs, and CampusX Assistant widget.
