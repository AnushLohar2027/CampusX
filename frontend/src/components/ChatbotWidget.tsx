import { useState } from 'react';
import { MessageCircle, Send, Sparkles, X } from 'lucide-react';
import type { Role } from '../types/auth';

const QUICK_PROMPTS: Record<Role, string[]> = {
  STUDENT: [
    'How is my 75% attendance calculated?',
    'When is my next assignment due?',
    'How do I verify certificates?',
  ],
  TEACHER: [
    'How does 1-Click Roll Call work?',
    'How to edit locked CIE marks?',
  ],
  HOD: [
    'Show pending correction approvals',
    'Which division has at-risk students?',
  ],
  ADMIN: [
    'Which Stage 2 auth endpoints are live?',
    'Where do OTP emails go in dev?',
  ],
};

function replyForPrompt(prompt: string): string {
  const q = prompt.toLowerCase();
  if (q.includes('75%')) {
    return 'Demo College enforces a 75% minimum attendance rule (institution_settings). Only PRESENT sessions count toward attendance; LEAVE does not.';
  }
  if (q.includes('assignment')) {
    return 'DBMS Mini-Project ER Diagram Submission is due tomorrow at 11:59 PM (20 Marks).';
  }
  if (q.includes('certificate')) {
    return 'Upload certificates in Resume & Vault. Once Faculty/TPO marks them VERIFIED, they appear on your placement profile.';
  }
  if (q.includes('roll call')) {
    return 'All enrolled students default to PRESENT so faculty only toggle absentees before saving the session.';
  }
  if (q.includes('locked')) {
    return 'Locked CIE marks and attendance require an auditable correction_requests entry approved by your HOD.';
  }
  if (q.includes('endpoint') || q.includes('auth')) {
    return 'Stage 2 exposes /api/health, /api/v1/auth/{login, otp/request, otp/verify, forgot-password, reset-password, accept-invite, refresh, logout, me, change-password}, and /api/v1/admin/ping.';
  }
  if (q.includes('otp') || q.includes('mailpit')) {
    return 'In development, OTP and password-reset emails are sent to Mailpit at http://localhost:8025.';
  }
  return 'Stage 3 frontend shell is active! Academic CRUD modules will connect in Stage 4+ on top of the existing Stage 2 auth API.';
}

export function ChatbotWidget({ role }: { role: Role }) {
  const [toastOpen, setToastOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ from: 'bot' | 'user'; text: string }[]>([
    {
      from: 'bot',
      text: 'Hi! I am the CampusX Assistant. Ask about attendance rules, auth endpoints, or deadlines.',
    },
  ]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { from: 'user', text: trimmed },
      { from: 'bot', text: replyForPrompt(trimmed) },
    ]);
    setInput('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* Popover Chat Drawer */}
      {drawerOpen && (
        <div className="w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-float sm:w-96">
          <div className="flex items-center justify-between bg-[#6D28D9] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-bold">CampusX Assistant</span>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg p-1 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-64 space-y-2.5 overflow-y-auto p-3.5">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  m.from === 'bot'
                    ? 'bg-slate-100 text-slate-800'
                    : 'ml-auto max-w-[85%] bg-[#7C3AED] text-white'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-3 py-2">
            {QUICK_PROMPTS[role].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-[10.5px] font-semibold text-violet-700 hover:bg-violet-100"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-slate-100 p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask CampusX..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      <div className="flex items-end gap-3">
        {/* Dismissible Announcement Toast matching screenshot */}
        {toastOpen && !drawerOpen && (
          <div className="relative max-w-[230px] rounded-2xl border border-slate-200 bg-white p-3.5 pr-8 shadow-float">
            <button
              type="button"
              onClick={() => setToastOpen(false)}
              aria-label="Dismiss chatbot notice"
              className="absolute right-2.5 top-2.5 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <div className="text-[12.5px] font-bold text-slate-900">
              Announcing our new Chatbot!
            </div>
            <p className="mt-1 text-[11px] leading-snug text-slate-500">
              Try out the CampusX assistant for attendance & academic queries.
            </p>
          </div>
        )}

        {/* Purple Circular FAB */}
        <button
          type="button"
          onClick={() => {
            setDrawerOpen((o) => !o);
            setToastOpen(false);
          }}
          aria-label="Toggle CampusX Assistant"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#6D28D9] text-white shadow-float transition-transform hover:scale-105 hover:bg-[#5B21B6]"
        >
          <MessageCircle className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
