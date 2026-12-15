export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#1D4ED8] to-[#0EA5E9] text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M4 17L10 6l4 7 6-9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="4" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Student OS
          </div>
          <div className="text-[16px] font-extrabold tracking-tight text-slate-900">
            CAMPUS<span className="text-blue-600">X</span>
          </div>
        </div>
      )}
    </div>
  );
}
