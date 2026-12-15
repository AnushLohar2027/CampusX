import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Coins,
  ExternalLink,
  Flame,
  Shield,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { RoleDashboardData } from '../data/stage3MockData';
import type { Role } from '../types/auth';

interface RightRailProps {
  data: RoleDashboardData;
  role: Role;
  onNavigate: (viewId: string) => void;
}

type TrackerTab = 'monthly' | 'leaderboard' | 'badges';

export function RightRail({ data, role, onNavigate }: RightRailProps) {
  const [tab, setTab] = useState<TrackerTab>('leaderboard');

  return (
    <aside className="w-full shrink-0 space-y-4 xl:w-[310px]">
      {/* Top 3-metric pill card (XP/Attendance, Streak, Rank) */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-card">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-[11px] font-extrabold text-amber-700">
            XP
          </span>
          <div>
            <div className="text-[14px] font-bold leading-none text-slate-900">
              {data.topStats.primaryValue}
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-slate-400">
              {data.topStats.primaryLabel}
            </div>
          </div>
        </div>

        <div className="h-6 w-px bg-slate-100" />

        <div className="flex items-center gap-1.5">
          <Flame className="h-5 w-5 fill-orange-500 text-orange-500" />
          <span className="text-[14px] font-bold text-slate-900">
            {data.topStats.streakValue}
          </span>
        </div>

        <div className="h-6 w-px bg-slate-100" />

        <div className="flex items-center gap-1.5">
          <Trophy className="h-5 w-5 text-amber-500" />
          <span className="text-[14px] font-bold text-slate-900">
            {data.topStats.rankValue}
          </span>
        </div>
      </div>

      {/* Tabbed Card: Monthly Tracker | Leaderboard | Badges */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        {/* Segmented pill tab bar */}
        <div className="grid grid-cols-3 rounded-xl bg-slate-100/80 p-1 text-[11.5px] font-semibold">
          <button
            type="button"
            onClick={() => setTab('monthly')}
            className={`rounded-lg px-2 py-1.5 transition-all ${
              tab === 'monthly'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setTab('leaderboard')}
            className={`rounded-lg px-2 py-1.5 transition-all ${
              tab === 'leaderboard'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Leaderboard
          </button>
          <button
            type="button"
            onClick={() => setTab('badges')}
            className={`rounded-lg px-2 py-1.5 transition-all ${
              tab === 'badges'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Badges
          </button>
        </div>

        {tab === 'leaderboard' && (
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[13.5px] font-bold text-slate-900">
                    {data.leagueName}
                  </div>
                  <div className="text-[11px] font-medium text-slate-400">
                    {data.leagueSub}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    role === 'TEACHER'
                      ? 'rollcall'
                      : role === 'HOD'
                        ? 'approvals'
                        : role === 'ADMIN'
                          ? 'system'
                          : 'attendance',
                  )
                }
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>View</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {data.leaderboard.map((entry) => (
                <div
                  key={entry.rank}
                  className={`flex items-center justify-between rounded-xl px-2.5 py-2 transition-colors ${
                    entry.isCurrentUser ? 'bg-blue-50/70 ring-1 ring-blue-100' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-4 text-center text-xs font-bold text-slate-500">
                      {entry.rank}
                    </span>
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${entry.avatarBg}`}
                    >
                      {entry.name
                        .split(' ')
                        .slice(0, 2)
                        .map((p) => p[0])
                        .join('')}
                    </div>
                    <div>
                      <div className="text-[12.5px] font-semibold text-slate-800">
                        {entry.name}
                      </div>
                      <div className="text-[10.5px] text-slate-400">{entry.subtitle}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[12px] font-bold text-slate-700">
                    <Coins className="h-3.5 w-3.5 text-amber-500" />
                    <span>{entry.points}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'monthly' && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">This Week Consistency</span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                75% Rule Safe
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {data.monthlyAttendanceDays.map((d, i) => (
                <div
                  key={i}
                  className={`flex flex-col items-center rounded-xl py-2 text-[11px] font-bold ${
                    d.status === 'present'
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : d.status === 'absent'
                        ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200'
                        : 'bg-slate-50 text-slate-400'
                  }`}
                >
                  <span>{d.day}</span>
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-current" />
                </div>
              ))}
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Only PRESENT lectures count toward the 75% minimum institutional rule.
            </p>
          </div>
        )}

        {tab === 'badges' && (
          <div className="mt-4 space-y-2.5">
            {data.badges.map((b) => (
              <div
                key={b.title}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
              >
                <Award
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    b.status === 'VERIFIED' ? 'text-emerald-600' : 'text-amber-500'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-800">
                      {b.title}
                    </span>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                        b.status === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">{b.note}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Secondary Action Card (PACE / Skill Readiness style) */}
      <button
        type="button"
        onClick={() => onNavigate(data.secondaryCard.targetView)}
        className="flex w-full items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card transition-all hover:border-blue-200 hover:shadow-sm"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
              {data.secondaryCard.eyebrow}
            </div>
            <div className="mt-0.5 text-[13.5px] font-bold text-slate-900">
              {data.secondaryCard.title}
            </div>
            <p className="mt-1 text-[11.5px] leading-snug text-slate-500">
              {data.secondaryCard.description}
            </p>
          </div>
        </div>
        <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {/* Soft Gradient Promo Card */}
      <button
        type="button"
        onClick={() => onNavigate(data.promoCard.targetView)}
        className="promo-soft-gradient flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 text-left shadow-card transition-all hover:border-blue-200"
      >
        <div>
          <div className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-700">
            <span>{data.promoCard.title}</span>
            <ArrowRight className="h-3.5 w-3.5 text-blue-600" />
          </div>
          <div className="mt-1 text-[17px] font-extrabold text-slate-900">
            {data.promoCard.highlight}
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-slate-500">
            {data.promoCard.subtext}
          </div>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
      </button>
    </aside>
  );
}
