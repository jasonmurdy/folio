import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { SpreadData } from '../types/booklet';
import { SpreadRenderer } from './SpreadRenderer';
import { trackBookletEvent } from '../lib/analytics';

interface FlipbookEngineProps {
  bookletId: string;
  spreads: SpreadData[];
}

export function FlipbookEngine({ bookletId, spreads }: FlipbookEngineProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= spreads.length || nextIndex === activeIndex) {
        return;
      }
      setDirection(nextIndex > activeIndex ? 1 : -1);
      setActiveIndex(nextIndex);
      trackBookletEvent({
        bookletId,
        eventType: 'page_view',
        pageIndex: nextIndex,
      });
    },
    [activeIndex, bookletId, spreads.length]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') goTo(activeIndex + 1);
      if (e.key === 'ArrowLeft') goTo(activeIndex - 1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, goTo]);

  const currentSpread = spreads[activeIndex];
  if (!currentSpread) return null;

  return (
    <div className="space-y-6">
      {/* Spread Viewport */}
      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentSpread.id}
            custom={direction}
            initial={{
              opacity: 0,
              x: direction > 0 ? 48 : -48,
              rotateY: direction > 0 ? 4 : -4,
            }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            exit={{
              opacity: 0,
              x: direction > 0 ? -48 : 48,
              rotateY: direction > 0 ? -4 : 4,
            }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1400 }}
          >
            <SpreadRenderer
              spread={currentSpread}
              bookletId={bookletId}
              onExplore={() => goTo(1)}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Spread Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-border bg-brand-surface px-5 py-3.5 shadow-sm">
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous spread"
          className="inline-flex items-center gap-2 rounded-full border border-brand-border px-4 py-2 text-xs font-medium uppercase tracking-wider text-brand-text transition hover:border-brand-accent disabled:opacity-35 disabled:pointer-events-none"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {/* Chapter Dots */}
        <div className="flex items-center gap-2">
          {spreads.map((s, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Go to spread ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  isActive
                    ? 'w-8 bg-brand-accent'
                    : 'w-2 bg-brand-border hover:bg-brand-muted'
                }`}
              />
            );
          })}
          <span className="ml-2 text-xs font-medium tabular-nums text-brand-muted">
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(spreads.length).padStart(2, '0')}
          </span>
        </div>

        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          disabled={activeIndex === spreads.length - 1}
          aria-label="Next spread"
          className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:brightness-110 disabled:opacity-35 disabled:pointer-events-none"
        >
          <span className="hidden sm:inline">Next Spread</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
