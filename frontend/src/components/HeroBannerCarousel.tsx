import { useState } from 'react';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, ShieldCheck, Star } from 'lucide-react';
import type { HeroSlide } from '../data/stage3MockData';

interface HeroBannerCarouselProps {
  slides: HeroSlide[];
  onNavigate: (viewId: string) => void;
}

export function HeroBannerCarousel({ slides, onNavigate }: HeroBannerCarouselProps) {
  const [index, setIndex] = useState(0);
  const safeIndex = index % slides.length;
  const slide = slides[safeIndex];

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  return (
    <div className="space-y-3">
      <div className="relative flex items-center gap-2">
        {slides.length > 1 && (
          <button
            type="button"
            onClick={prev}
            aria-label="Previous banner"
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 sm:flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        <div className="hero-navy-banner relative flex-1 overflow-hidden rounded-2xl px-6 py-5 text-white shadow-sm">
          {/* Subtle decorative radial glow */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blue-400/15 blur-2xl" />

          <div className="relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            {/* Left Emblem Shield Badge matching screenshot */}
            <div className="flex items-center gap-5">
              <div className="relative hidden h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-b from-slate-800/80 to-slate-950/90 p-2 text-center shadow-lg sm:flex">
                <span className="absolute -left-2 -top-2 rotate-[-14deg] rounded-full bg-amber-400 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-slate-950 shadow">
                  {slide.badgeTop}
                </span>
                <ShieldCheck className="mb-1 h-5 w-5 text-sky-400" />
                <div className="text-[13px] font-extrabold leading-tight text-white">
                  {slide.badgeTitle}
                </div>
                <div className="mt-1 flex items-center gap-0.5 text-amber-400">
                  <Star className="h-2.5 w-2.5 fill-current" />
                  <Star className="h-2.5 w-2.5 fill-current" />
                  <Star className="h-2.5 w-2.5 fill-current" />
                  <Star className="h-2.5 w-2.5 fill-current" />
                  <Star className="h-2.5 w-2.5 fill-current" />
                </div>
                <div className="mt-1 text-[9px] font-medium text-slate-300">
                  {slide.badgeSub}
                </div>
              </div>

              <div className="max-w-xl">
                <h2 className="text-[16px] font-extrabold uppercase leading-snug tracking-tight text-white sm:text-[18px]">
                  {slide.headline}
                </h2>
                <p className="mt-1.5 text-[13px] font-medium text-blue-100/90">
                  {slide.subline}
                </p>
              </div>
            </div>

            {/* Right CTA Button + Metadata */}
            <div className="flex shrink-0 flex-col items-start md:items-center">
              <button
                type="button"
                onClick={() => onNavigate(slide.targetView)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#6D28D9]"
              >
                <span>{slide.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-blue-100/80">
                <Calendar className="h-3 w-3" />
                <span>{slide.ctaMeta}</span>
              </div>
            </div>
          </div>
        </div>

        {slides.length > 1 && (
          <button
            type="button"
            onClick={next}
            aria-label="Next banner"
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 sm:flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Pagination dots */}
      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === safeIndex ? 'w-3.5 bg-[#6D28D9]' : 'w-1.5 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
