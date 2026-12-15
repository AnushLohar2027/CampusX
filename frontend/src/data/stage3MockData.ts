import type { Role } from '../types/auth';

export interface NavItemConfig {
  id: string;
  label: string;
  icon:
    | 'home'
    | 'journey'
    | 'library'
    | 'live'
    | 'events'
    | 'ladder'
    | 'mic'
    | 'resume'
    | 'briefcase'
    | 'playground'
    | 'calendar'
    | 'doubts'
    | 'bell'
    | 'rollcall'
    | 'marks'
    | 'alerts'
    | 'approvals'
    | 'users'
    | 'shield'
    | 'audit';
  badge?: string;
  badgeVariant?: 'new' | 'live' | 'count';
  external?: boolean;
}

export interface NavSectionConfig {
  id: string;
  title?: string;
  collapsible?: boolean;
  items: NavItemConfig[];
}

export interface HeroSlide {
  id: string;
  badgeTop: string;
  badgeTitle: string;
  badgeSub: string;
  headline: string;
  subline: string;
  ctaLabel: string;
  ctaMeta: string;
  targetView: string;
}

export interface TimelineItem {
  id: string;
  title: string;
  durationOrTime: string;
  categoryLabel: string;
  pointsOrMeta: string;
  kind: 'learning' | 'assessment' | 'lecture' | 'action';
  completed: boolean;
  roomOrOwner: string;
  detailNote: string;
}

export interface ScheduleTopic {
  id: string;
  topicLabel: string;
  title: string;
  items: TimelineItem[];
}

export interface WeekSchedule {
  id: string;
  label: string;
  dateRange: string;
  progressPercent: number;
  courseEyebrow: string;
  moduleTitle: string;
  topics: ScheduleTopic[];
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  subtitle: string;
  points: number;
  isCurrentUser?: boolean;
  avatarBg: string;
}

export interface RoleDashboardData {
  roleLabel: string;
  subtitle: string;
  navSections: NavSectionConfig[];
  heroSlides: HeroSlide[];
  weeks: WeekSchedule[];
  topStats: {
    primaryLabel: string;
    primaryValue: string;
    streakValue: string;
    rankValue: string;
  };
  leagueName: string;
  leagueSub: string;
  leaderboard: LeaderboardEntry[];
  monthlyAttendanceDays: { day: string; status: 'present' | 'absent' | 'holiday' }[];
  badges: { title: string; status: 'VERIFIED' | 'IN PROGRESS'; note: string }[];
  secondaryCard: {
    eyebrow: string;
    title: string;
    description: string;
    targetView: string;
  };
  promoCard: {
    title: string;
    highlight: string;
    subtext: string;
    targetView: string;
  };
}

export const ROLE_DASHBOARD_DATA: Record<Role, RoleDashboardData> = {
  STUDENT: {
    roleLabel: 'Student • BCA Sem 2-A',
    subtitle: 'Demo College • Roll #01',
    navSections: [
      {
        id: 'primary',
        items: [
          { id: 'home', label: 'Home', icon: 'home' },
          { id: 'journey', label: 'My Journey', icon: 'journey' },
          { id: 'subjects', label: 'Course Library', icon: 'library' },
          { id: 'attendance', label: 'Attendance (75%)', icon: 'live' },
          { id: 'events', label: 'Events & Notices', icon: 'events', badge: '2', badgeVariant: 'count' },
        ],
      },
      {
        id: 'academics',
        title: 'ACADEMICS & CIE',
        collapsible: true,
        items: [
          { id: 'marks', label: 'CIE & Practical Marks', icon: 'ladder' },
          { id: 'assignments', label: 'Assignments', icon: 'mic', badge: 'New', badgeVariant: 'new' },
          { id: 'resume', label: 'Resume & Vault', icon: 'resume', badge: 'New', badgeVariant: 'new' },
        ],
      },
      {
        id: 'campus_hub',
        title: 'CAMPUS HUB',
        collapsible: true,
        items: [
          { id: 'placement', label: 'Placement Drives', icon: 'briefcase', badge: 'New', badgeVariant: 'new' },
          { id: 'timetable', label: 'Timetable', icon: 'calendar' },
          { id: 'queries', label: 'Grade Queries', icon: 'doubts', badge: 'LIVE', badgeVariant: 'live', external: true },
          { id: 'notifications', label: 'Notifications', icon: 'bell' },
        ],
      },
    ],
    heroSlides: [
      {
        id: 'cert-drive',
        badgeTop: 'VERIFIED',
        badgeTitle: '75% Rule',
        badgeSub: 'CampusX Track',
        headline: 'BCA SEM 2: STAY ABOVE 75% ATTENDANCE & CIE TRACK',
        subline: 'Your live attendance is 86.4% across 5 core subjects — safe zone for Exam Eligibility!',
        ctaLabel: 'View Attendance',
        ctaMeta: 'Min Required: 75%',
        targetView: 'attendance',
      },
      {
        id: 'tpo-drive',
        badgeTop: 'NEW',
        badgeTitle: 'TPO Ready',
        badgeSub: 'Verified Vault',
        headline: 'BUILD YOUR VERIFIED SKILL VAULT & PLACEMENT RESUME',
        subline: 'Upload certificates for faculty verification and unlock campus placement eligibility.',
        ctaLabel: 'Open Vault',
        ctaMeta: 'Cycle: 2026-27',
        targetView: 'resume',
      },
      {
        id: 'cie-alert',
        badgeTop: 'LIVE',
        badgeTitle: 'CIE-1 Grid',
        badgeSub: 'Demo College',
        headline: 'CONTINUOUS INTERNAL EVALUATION & ASSIGNMENT DEADLINES',
        subline: '2 upcoming submissions due this week. Check rubrics and submit before 11:59 PM.',
        ctaLabel: 'Go to Tasks',
        ctaMeta: '2 Due This Week',
        targetView: 'assignments',
      },
    ],
    weeks: [
      {
        id: 'w10',
        label: 'Week - 10',
        dateRange: '14th Dec - 20th Dec',
        progressPercent: 68,
        courseEyebrow: 'CS-201 • DATA STRUCTURES & DBMS',
        moduleTitle: "Today's Classes & Deadlines",
        topics: [
          {
            id: 't1',
            topicLabel: 'TOPIC',
            title: 'Relational Normalization & Indexing (1/2)',
            items: [
              {
                id: 's1',
                title: 'DBMS Lecture: BCNF & Functional Dependencies',
                durationOrTime: '50 Mins',
                categoryLabel: 'Lecture • Hall A',
                pointsOrMeta: '92% Att.',
                kind: 'learning',
                completed: true,
                roomOrOwner: 'Prof. Ananya Sharma • Hall A',
                detailNote: 'Covered 3NF to BCNF decomposition examples. Attendance recorded as PRESENT.',
              },
              {
                id: 's2',
                title: 'DBMS Mini-Project ER Diagram Submission',
                durationOrTime: 'Due Tomorrow',
                categoryLabel: 'Assignment',
                pointsOrMeta: '20 Marks',
                kind: 'assessment',
                completed: false,
                roomOrOwner: 'Course Offering • BCA Sem 2 Div A',
                detailNote: 'Upload normalized ER schema PDF before tomorrow 11:59 PM.',
              },
            ],
          },
          {
            id: 't2',
            topicLabel: 'MINOR TRACK',
            title: 'Full-Stack Web Engineering (1/2)',
            items: [
              {
                id: 's3',
                title: 'React & TypeScript Component Architecture Lab',
                durationOrTime: '1:30 PM',
                categoryLabel: 'Practical • Lab 2',
                pointsOrMeta: '84% Att.',
                kind: 'learning',
                completed: true,
                roomOrOwner: 'Cross-Division Roster • Lab 2',
                detailNote: 'Minor track practical session across Divisions A & B.',
              },
              {
                id: 's4',
                title: 'CIE-1 Practical Evaluation Quiz',
                durationOrTime: '15 Mins',
                categoryLabel: 'Assessment',
                pointsOrMeta: '10 Marks',
                kind: 'assessment',
                completed: false,
                roomOrOwner: 'Evaluated in CIE Grid',
                detailNote: 'Covers Hooks, State, and REST API error states.',
              },
            ],
          },
        ],
      },
      {
        id: 'w09',
        label: 'Week - 9',
        dateRange: '7th Dec - 13th Dec',
        progressPercent: 100,
        courseEyebrow: 'CS-202 • OPERATING SYSTEMS',
        moduleTitle: 'CPU Scheduling & Process Sync',
        topics: [
          {
            id: 't3',
            topicLabel: 'TOPIC',
            title: 'Semaphores & Deadlock Avoidance (2/2)',
            items: [
              {
                id: 's5',
                title: "Banker's Algorithm Numerical Practice",
                durationOrTime: '45 Mins',
                categoryLabel: 'Learning',
                pointsOrMeta: 'Completed',
                kind: 'learning',
                completed: true,
                roomOrOwner: 'Prof. R. Joshi • Room 104',
                detailNote: 'All 4 safety sequence problems completed.',
              },
            ],
          },
        ],
      },
    ],
    topStats: {
      primaryLabel: 'Attendance',
      primaryValue: '86.4%',
      streakValue: '12d',
      rankValue: '#2',
    },
    leagueName: 'Div A • Sem 2',
    leagueSub: 'Dec 2026',
    leaderboard: [
      { rank: 1, name: 'Sooraj K V', subtitle: '94.2% Att.', points: 996, avatarBg: 'bg-indigo-100 text-indigo-700' },
      { rank: 2, name: 'Abhang Kulkarni', subtitle: '86.4% Att.', points: 933, isCurrentUser: true, avatarBg: 'bg-blue-100 text-blue-700' },
      { rank: 3, name: 'Rajnandini P', subtitle: '85.0% Att.', points: 867, avatarBg: 'bg-emerald-100 text-emerald-700' },
    ],
    monthlyAttendanceDays: [
      { day: 'M', status: 'present' },
      { day: 'T', status: 'present' },
      { day: 'W', status: 'present' },
      { day: 'T', status: 'absent' },
      { day: 'F', status: 'present' },
      { day: 'S', status: 'holiday' },
    ],
    badges: [
      { title: 'AWS Cloud Practitioner', status: 'VERIFIED', note: 'Verified by Faculty Advisor' },
      { title: 'SQL & Relational Modeling', status: 'VERIFIED', note: 'Verified by Dept Faculty' },
      { title: 'SIH Hackathon Finalist', status: 'IN PROGRESS', note: 'Pending TPO verification' },
    ],
    secondaryCard: {
      eyebrow: 'PLACEMENT READINESS',
      title: 'TPO Skill & Eligibility Check',
      description: 'Verify competencies and check live campus drive criteria',
      targetView: 'placement',
    },
    promoCard: {
      title: 'Achievement Vault',
      highlight: '2 Verified',
      subtext: 'Certificates synced to Resume',
      targetView: 'resume',
    },
  },
  TEACHER: {
    roleLabel: 'Faculty • Computer Applications',
    subtitle: 'Staff Code: T001 • 3 Offerings',
    navSections: [
      {
        id: 'primary',
        items: [
          { id: 'home', label: 'Faculty Home', icon: 'home' },
          { id: 'rollcall', label: '1-Click Roll Call', icon: 'rollcall', badge: 'LIVE', badgeVariant: 'live' },
          { id: 'marks', label: 'CIE Marks Grid', icon: 'marks' },
          { id: 'assignments', label: 'Assignments', icon: 'mic' },
          { id: 'events', label: 'Dept Notices', icon: 'events', badge: '1', badgeVariant: 'count' },
        ],
      },
      {
        id: 'mentoring',
        title: 'MENTORING & COMPLIANCE',
        collapsible: true,
        items: [
          { id: 'atrisk', label: 'At-Risk (<75%)', icon: 'alerts', badge: '3', badgeVariant: 'new' },
          { id: 'queries', label: 'Correction Requests', icon: 'doubts' },
          { id: 'timetable', label: 'My Schedule', icon: 'calendar' },
        ],
      },
    ],
    heroSlides: [
      {
        id: 't-rollcall',
        badgeTop: 'FAST',
        badgeTitle: '1-Click',
        badgeSub: 'Roll Call',
        headline: 'MARK DIVISION ATTENDANCE IN UNDER 30 SECONDS',
        subline: 'All 62 students in BCA Sem 2 Div A default to Present — simply tap absentees and save.',
        ctaLabel: 'Open Roll Call',
        ctaMeta: 'Session #28 Today',
        targetView: 'rollcall',
      },
      {
        id: 't-cie',
        badgeTop: 'GRID',
        badgeTitle: 'CIE Marks',
        badgeSub: 'Excel Style',
        headline: 'ENTER CIE-1 & PRACTICAL SCORES WITH MAX-MARK VALIDATION',
        subline: 'Database rules reject out-of-range scores; locked cells use HOD correction approval.',
        ctaLabel: 'Open Marks Grid',
        ctaMeta: 'CS-201 • Max 20',
        targetView: 'marks',
      },
    ],
    weeks: [
      {
        id: 'w10',
        label: 'Week - 10',
        dateRange: '14th Dec - 20th Dec',
        progressPercent: 75,
        courseEyebrow: 'FACULTY DESK • BCA SEM 2 DIV A & B',
        moduleTitle: "Today's Lectures & Grading Tasks",
        topics: [
          {
            id: 'tt1',
            topicLabel: 'LECTURES',
            title: 'Scheduled Sessions (1/2)',
            items: [
              {
                id: 'ts1',
                title: '10:00 AM • DBMS (CS-201) — Div A Roll Call',
                durationOrTime: '58/62 Present',
                categoryLabel: '93.5% Turnout',
                pointsOrMeta: 'Saved',
                kind: 'action',
                completed: true,
                roomOrOwner: 'Hall A • Session #28',
                detailNote: '4 absentees flagged; 2 fell below 75% threshold.',
              },
              {
                id: 'ts2',
                title: '02:00 PM • CIE-1 Practical Marks Lock (Div B)',
                durationOrTime: 'Pending 4 cells',
                categoryLabel: 'CIE Grid',
                pointsOrMeta: 'Max 20',
                kind: 'assessment',
                completed: false,
                roomOrOwner: 'Lab 1 • BCA Sem 2 Div B',
                detailNote: 'Complete remaining 4 practical scores before locking.',
              },
            ],
          },
        ],
      },
    ],
    topStats: {
      primaryLabel: 'Turnout',
      primaryValue: '93.5%',
      streakValue: '4 cls',
      rankValue: '3 risk',
    },
    leagueName: 'At-Risk (<75%)',
    leagueSub: 'Div A Monitor',
    leaderboard: [
      { rank: 1, name: 'Rohan Gupta (#32)', subtitle: 'Needs 5 classes', points: 64, avatarBg: 'bg-rose-100 text-rose-700' },
      { rank: 2, name: 'Amit Verma (#03)', subtitle: 'Needs 4 classes', points: 68, avatarBg: 'bg-amber-100 text-amber-700' },
      { rank: 3, name: 'Harsh Mehta (#06)', subtitle: 'Needs 2 classes', points: 71, avatarBg: 'bg-amber-100 text-amber-700' },
    ],
    monthlyAttendanceDays: [
      { day: 'M', status: 'present' },
      { day: 'T', status: 'present' },
      { day: 'W', status: 'present' },
      { day: 'T', status: 'present' },
      { day: 'F', status: 'present' },
      { day: 'S', status: 'holiday' },
    ],
    badges: [
      { title: '100% On-Time Roll Call', status: 'VERIFIED', note: '28/28 sessions logged' },
      { title: 'CIE-1 Grading Complete', status: 'IN PROGRESS', note: 'Div A locked, Div B 93%' },
    ],
    secondaryCard: {
      eyebrow: 'CORRECTIONS',
      title: 'Request Locked Marks Edit',
      description: 'Submit an auditable correction request to your HOD',
      targetView: 'queries',
    },
    promoCard: {
      title: 'Defaulter Report',
      highlight: '3 Students',
      subtext: 'Below 75% threshold in Div A',
      targetView: 'atrisk',
    },
  },
  HOD: {
    roleLabel: 'HOD • Computer Applications',
    subtitle: 'Department Oversight • CA',
    navSections: [
      {
        id: 'primary',
        items: [
          { id: 'home', label: 'HOD Overview', icon: 'home' },
          { id: 'approvals', label: 'Correction Approvals', icon: 'approvals', badge: '2', badgeVariant: 'count' },
          { id: 'attendance', label: 'Dept Attendance', icon: 'live' },
          { id: 'marks', label: 'CIE Lock Status', icon: 'marks' },
          { id: 'events', label: 'Dept Circulars', icon: 'events' },
        ],
      },
      {
        id: 'governance',
        title: 'DEPARTMENT CONTROL',
        collapsible: true,
        items: [
          { id: 'atrisk', label: 'At-Risk Watchlist', icon: 'alerts', badge: 'New', badgeVariant: 'new' },
          { id: 'rollcall', label: 'Faculty Offerings', icon: 'rollcall' },
        ],
      },
    ],
    heroSlides: [
      {
        id: 'hod-approvals',
        badgeTop: 'ACTION',
        badgeTitle: '2 Pending',
        badgeSub: 'Approvals',
        headline: 'REVIEW LOCKED ATTENDANCE & MARKS CORRECTION REQUESTS',
        subline: 'Every locked score change passes through HOD approval with full audit trail.',
        ctaLabel: 'Review Queue',
        ctaMeta: '2 Pending Today',
        targetView: 'approvals',
      },
    ],
    weeks: [
      {
        id: 'w10',
        label: 'Week - 10',
        dateRange: '14th Dec - 20th Dec',
        progressPercent: 84,
        courseEyebrow: 'COMPUTER APPLICATIONS • BCA SEM 2, 4, 6',
        moduleTitle: 'Department Governance Queue',
        topics: [
          {
            id: 'ht1',
            topicLabel: 'APPROVALS',
            title: 'Correction Requests & Audits (1/2)',
            items: [
              {
                id: 'hs1',
                title: 'Marks Correction: Amit Verma (CS-201 CIE-1)',
                durationOrTime: 'Requested 2h ago',
                categoryLabel: 'Prof. Ananya Sharma',
                pointsOrMeta: '14 -> 16',
                kind: 'action',
                completed: false,
                roomOrOwner: 'Reason: Medical re-evaluation verified',
                detailNote: 'Approve or reject with audit log entry.',
              },
              {
                id: 'hs2',
                title: 'Attendance Correction: Div B Session #24',
                durationOrTime: 'Requested Yesterday',
                categoryLabel: 'Prof. R. Joshi',
                pointsOrMeta: '1 Student',
                kind: 'action',
                completed: false,
                roomOrOwner: 'Reason: Official hackathon duty leave',
                detailNote: 'Verify supporting event letter before approving.',
              },
            ],
          },
        ],
      },
    ],
    topStats: {
      primaryLabel: 'Dept Att.',
      primaryValue: '86.2%',
      streakValue: '14 fac',
      rankValue: '2 req',
    },
    leagueName: 'Division Health',
    leagueSub: 'CA Department',
    leaderboard: [
      { rank: 1, name: 'BCA Sem 6 Div A', subtitle: 'CIE 100% locked', points: 91, avatarBg: 'bg-emerald-100 text-emerald-700' },
      { rank: 2, name: 'BCA Sem 2 Div A', subtitle: 'CIE 100% locked', points: 86, avatarBg: 'bg-blue-100 text-blue-700' },
      { rank: 3, name: 'BCA Sem 4 Div B', subtitle: '3 at-risk flagged', points: 79, avatarBg: 'bg-amber-100 text-amber-700' },
    ],
    monthlyAttendanceDays: [
      { day: 'M', status: 'present' },
      { day: 'T', status: 'present' },
      { day: 'W', status: 'present' },
      { day: 'T', status: 'present' },
      { day: 'F', status: 'present' },
      { day: 'S', status: 'holiday' },
    ],
    badges: [
      { title: 'Zero Unaudited Edits', status: 'VERIFIED', note: 'All locked changes approved' },
      { title: 'Sem 2 CIE Review', status: 'IN PROGRESS', note: '5/6 divisions locked' },
    ],
    secondaryCard: {
      eyebrow: 'WATCHLIST',
      title: 'Department At-Risk Report',
      description: 'Inspect students below 75% attendance across Sem 2, 4, 6',
      targetView: 'atrisk',
    },
    promoCard: {
      title: 'Approval Queue',
      highlight: '2 Waiting',
      subtext: 'Click to approve or reject',
      targetView: 'approvals',
    },
  },
  ADMIN: {
    roleLabel: 'College Admin • SuperUser',
    subtitle: 'Institution: DEMO',
    navSections: [
      {
        id: 'primary',
        items: [
          { id: 'home', label: 'Admin Console', icon: 'home' },
          { id: 'system', label: 'API & RBAC Health', icon: 'shield', badge: 'LIVE', badgeVariant: 'live' },
          { id: 'users', label: 'Users & Invites', icon: 'users' },
          { id: 'audit', label: 'Audit Logs', icon: 'audit' },
          { id: 'events', label: 'Campus Broadcasts', icon: 'events', badge: '1', badgeVariant: 'count' },
        ],
      },
      {
        id: 'setup',
        title: 'INSTITUTION SETUP',
        collapsible: true,
        items: [
          { id: 'subjects', label: 'Depts & Programs', icon: 'library' },
          { id: 'attendance', label: '75% Policy Rules', icon: 'ladder' },
        ],
      },
    ],
    heroSlides: [
      {
        id: 'adm-rbac',
        badgeTop: 'STAGE 2',
        badgeTitle: 'Auth + RBAC',
        badgeSub: 'Live Verified',
        headline: 'CAMPUSX ADMIN CONSOLE: AUTHENTICATION, RBAC & AUDIT READY',
        subline: 'Argon2id passwords, rotating httpOnly refresh tokens, and DB-backed role checks active.',
        ctaLabel: 'Test RBAC Ping',
        ctaMeta: 'GET /api/v1/admin/ping',
        targetView: 'system',
      },
    ],
    weeks: [
      {
        id: 'w10',
        label: 'System Log',
        dateRange: 'Demo College (DEMO)',
        progressPercent: 100,
        courseEyebrow: 'STAGE 1 & 2 INFRASTRUCTURE',
        moduleTitle: 'Database Migrations & Auth Status',
        topics: [
          {
            id: 'at1',
            topicLabel: 'PLATFORM',
            title: 'Active Services & Governance (2/2)',
            items: [
              {
                id: 'as1',
                title: '10 SQL Migrations & Seed Data (BCA 6 Semesters, 75% Rule)',
                durationOrTime: 'Stage 1',
                categoryLabel: 'PostgreSQL 16',
                pointsOrMeta: 'Ready',
                kind: 'action',
                completed: true,
                roomOrOwner: 'database/migrations/001..010',
                detailNote: 'All core tables, views (v_attendance_summary, v_events), and smoke tests active.',
              },
              {
                id: 'as2',
                title: 'Stage 2 Auth Gateway + Mailpit OTP Outbox',
                durationOrTime: 'Stage 2',
                categoryLabel: '/api/v1/auth/*',
                pointsOrMeta: '24 Tests',
                kind: 'action',
                completed: true,
                roomOrOwner: 'backend/src/modules/auth',
                detailNote: 'Supports password, email OTP, forgot/reset password, invite acceptance, and rotation.',
              },
            ],
          },
        ],
      },
    ],
    topStats: {
      primaryLabel: 'Migrations',
      primaryValue: '10/10',
      streakValue: '4 roles',
      rankValue: 'RBAC',
    },
    leagueName: 'Role Directory',
    leagueSub: 'Institution DEMO',
    leaderboard: [
      { rank: 1, name: 'STUDENT Role', subtitle: 'Self attendance & CIE', points: 1, avatarBg: 'bg-blue-100 text-blue-700' },
      { rank: 2, name: 'TEACHER Role', subtitle: 'Roll call & marks', points: 2, avatarBg: 'bg-emerald-100 text-emerald-700' },
      { rank: 3, name: 'HOD / ADMIN', subtitle: 'Approvals & setup', points: 3, avatarBg: 'bg-violet-100 text-violet-700' },
    ],
    monthlyAttendanceDays: [
      { day: 'M', status: 'present' },
      { day: 'T', status: 'present' },
      { day: 'W', status: 'present' },
      { day: 'T', status: 'present' },
      { day: 'F', status: 'present' },
      { day: 'S', status: 'holiday' },
    ],
    badges: [
      { title: 'Argon2id + Rotating Refresh', status: 'VERIFIED', note: 'httpOnly cookie cx_refresh' },
      { title: 'Stage 4 Admin CRUD APIs', status: 'IN PROGRESS', note: 'Planned next after Stage 3 shell' },
    ],
    secondaryCard: {
      eyebrow: 'DIAGNOSTICS',
      title: 'Run Live RBAC & Health Check',
      description: 'Calls /api/health and /api/v1/admin/ping against Express API',
      targetView: 'system',
    },
    promoCard: {
      title: 'Mailpit Dev Inbox',
      highlight: 'Port 8025',
      subtext: 'Inspect OTP & reset emails',
      targetView: 'system',
    },
  },
};
