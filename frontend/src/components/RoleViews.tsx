import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import * as api from '../lib/api';
import { ApiError } from '../lib/api';
import type { Role } from '../types/auth';

interface RoleViewsProps {
  viewId: string;
  role: Role;
  mode: 'authenticated' | 'preview' | 'guest';
  onBackHome: () => void;
}

export function RoleViews({ viewId, role, mode, onBackHome }: RoleViewsProps) {
  const [rollCallRoster, setRollCallRoster] = useState([
    { roll: '01', name: 'Abhang Kulkarni', pct: 86, present: true },
    { roll: '02', name: 'Aditi Sharma', pct: 91, present: true },
    { roll: '03', name: 'Amit Verma', pct: 68, present: false },
    { roll: '04', name: 'Ananya Iyer', pct: 95, present: true },
    { roll: '05', name: 'Devansh Joshi', pct: 82, present: true },
    { roll: '06', name: 'Harsh Mehta', pct: 71, present: false },
  ]);
  const [rollSaved, setRollSaved] = useState(false);

  const [approvals, setApprovals] = useState([
    {
      id: 'c1',
      title: 'CIE-1 Marks Edit: Amit Verma (#03)',
      requester: 'Prof. Ananya Sharma • CS-201',
      change: '14 / 20 -> 16 / 20',
      reason: 'Medical re-evaluation verified',
      status: 'PENDING' as 'PENDING' | 'APPROVED' | 'REJECTED',
    },
    {
      id: 'c2',
      title: 'Attendance Override: Div B Session #24',
      requester: 'Prof. R. Joshi • CS-202',
      change: 'ABSENT -> PRESENT (1 student)',
      reason: 'Official hackathon duty leave',
      status: 'PENDING' as 'PENDING' | 'APPROVED' | 'REJECTED',
    },
  ]);

  const [pingResult, setPingResult] = useState<string | null>(null);
  const [pingLoading, setPingLoading] = useState(false);

  const runAdminPing = async () => {
    setPingLoading(true);
    setPingResult(null);
    try {
      const h = await api.checkHealth();
      if (mode === 'authenticated' && role === 'ADMIN') {
        const p = await api.adminPing();
        setPingResult(`GET /api/health -> ${h.status} | GET /api/v1/admin/ping -> ok: ${p.ok}`);
      } else {
        setPingResult(
          `GET /api/health -> ${h.status} (Sign in as real ADMIN to verify /api/v1/admin/ping RBAC)`,
        );
      }
    } catch (err) {
      setPingResult(
        err instanceof ApiError
          ? `API Error (${err.status}): ${err.message}`
          : 'Backend API (:4000) is not running.',
      );
    } finally {
      setPingLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </button>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
          Stage 3 UI Preview • Stage 4+ API modules pending
        </span>
      </div>

      {/* Attendance View */}
      {viewId === 'attendance' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
          <div className="schedule-pastel-header border-b border-slate-100 px-6 py-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              INSTITUTION RULE • 75% MINIMUM ATTENDANCE
            </div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">
              Subject-Wise Attendance Breakdown
            </h3>
          </div>
          <div className="divide-y divide-slate-100 px-6">
            {[
              { code: 'CS-201', name: 'Database Management Systems', pct: 88, attended: 22, total: 25 },
              { code: 'CS-202', name: 'Operating Systems', pct: 84, attended: 21, total: 25 },
              { code: 'CS-203', name: 'Data Structures & Algorithms', pct: 92, attended: 23, total: 25 },
              { code: 'MN-201', name: 'Minor: Full-Stack Web Engineering', pct: 74, attended: 17, total: 23 },
            ].map((s) => (
              <div key={s.code} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <div className="text-xs font-bold text-slate-400">{s.code}</div>
                  <div className="text-sm font-bold text-slate-900">{s.name}</div>
                  <div className="text-xs text-slate-500">
                    {s.attended} / {s.total} lectures marked PRESENT
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-2 rounded-full ${
                        s.pct >= 75 ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      s.pct >= 75
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {s.pct}% {s.pct < 75 ? '• Low' : '• Safe'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Teacher 1-Click Roll Call */}
      {viewId === 'rollcall' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
          <div className="schedule-pastel-header flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                SUB-MINUTE ROLL CALL • BCA SEM 2 DIV A
              </div>
              <h3 className="mt-1 text-lg font-bold text-slate-900">
                DBMS (CS-201) — Tap Only Absentees
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setRollCallRoster((r) => r.map((s) => ({ ...s, present: true })));
                setRollSaved(false);
              }}
              className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-emerald-700 shadow-sm ring-1 ring-emerald-200 hover:bg-emerald-50"
            >
              Mark All Present
            </button>
          </div>
          <div className="divide-y divide-slate-100 px-6">
            {rollCallRoster.map((st) => (
              <div key={st.roll} className="flex items-center justify-between py-3.5">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Roll #{st.roll} • {st.name}
                  </div>
                  <div className="text-xs text-slate-500">Overall attendance: {st.pct}%</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRollSaved(false);
                    setRollCallRoster((prev) =>
                      prev.map((x) => (x.roll === st.roll ? { ...x, present: !x.present } : x)),
                    );
                  }}
                  className={`rounded-xl px-4 py-1.5 text-xs font-bold transition-colors ${
                    st.present
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                  }`}
                >
                  {st.present ? 'PRESENT' : 'ABSENT'}
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            <span className="text-xs font-semibold text-slate-600">
              {rollCallRoster.filter((s) => s.present).length} Present •{' '}
              {rollCallRoster.filter((s) => !s.present).length} Absent
            </span>
            <button
              type="button"
              onClick={() => setRollSaved(true)}
              className="rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
            >
              {rollSaved ? 'Session Saved ✓' : 'Save Attendance Session'}
            </button>
          </div>
        </div>
      )}

      {/* HOD Correction Approvals */}
      {viewId === 'approvals' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
          <div className="schedule-pastel-header border-b border-slate-100 px-6 py-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              CORRECTION_REQUESTS • AUDITED WORKFLOW
            </div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">
              Pending HOD Correction Approvals
            </h3>
          </div>
          <div className="divide-y divide-slate-100 px-6">
            {approvals.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <div className="text-sm font-bold text-slate-900">{item.title}</div>
                  <div className="text-xs text-slate-500">
                    {item.requester} • <span className="font-semibold text-violet-700">{item.change}</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">{item.reason}</div>
                </div>
                <div className="flex items-center gap-2">
                  {item.status === 'PENDING' ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setApprovals((prev) =>
                            prev.map((a) => (a.id === item.id ? { ...a, status: 'APPROVED' } : a)),
                          )
                        }
                        className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setApprovals((prev) =>
                            prev.map((a) => (a.id === item.id ? { ...a, status: 'REJECTED' } : a)),
                          )
                        }
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        item.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admin Live API & RBAC Health Check */}
      {viewId === 'system' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Stage 2 Backend & RBAC Live Probe
                </h3>
                <p className="text-xs text-slate-500">
                  Tests real endpoints: <code>GET /api/health</code> and{' '}
                  <code>GET /api/v1/admin/ping</code>.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={pingLoading}
              onClick={runAdminPing}
              className="rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-60"
            >
              {pingLoading ? 'Probing...' : 'Run Live API Check'}
            </button>
          </div>
          {pingResult && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800">
              {pingResult}
            </div>
          )}
        </div>
      )}

      {/* Generic clean module preview card for other sidebar items */}
      {!['attendance', 'rollcall', 'approvals', 'system'].includes(viewId) && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
          <div className="schedule-pastel-header border-b border-slate-100 px-6 py-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              CAMPUSX MODULE • {role} WORKSPACE
            </div>
            <h3 className="mt-1 text-lg font-bold capitalize text-slate-900">
              {viewId.replace('-', ' ')} Workspace
            </h3>
          </div>
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ClipboardCheck className="h-4 w-4 text-blue-600" />
                <span>Stage 3 UI Layout Ready</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                This navigation view is wired into the Stage 3 sidebar shell and ready for Stage 4+
                backend routes (`academic`, `subjects`, `attendance`, `assessments`, `assignments`).
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                {viewId === 'marks' ? (
                  <Lock className="h-4 w-4 text-violet-600" />
                ) : viewId === 'atrisk' ? (
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                ) : viewId === 'users' ? (
                  <Users className="h-4 w-4 text-emerald-600" />
                ) : (
                  <FileText className="h-4 w-4 text-emerald-600" />
                )}
                <span>Database Rules Enforced in Stage 1</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Underlying schema tables and triggers in `database/migrations/001..010` are already
                defined for this workflow.
              </p>
            </div>
            <div className="sm:col-span-2 flex items-center gap-2 rounded-xl bg-emerald-50/70 px-4 py-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Use the Home tab in the left rail to inspect the main schedule timeline, hero
                banner carousel, and leaderboard tracker.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
