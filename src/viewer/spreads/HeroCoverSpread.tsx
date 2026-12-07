import { motion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import type { HeroCoverSpreadData } from '../../types/booklet';

interface HeroCoverSpreadProps {
  data: HeroCoverSpreadData;
  onExplore?: () => void;
}

export function HeroCoverSpread({ data, onExplore }: HeroCoverSpreadProps) {
  return (
    <section className="relative min-h-[68vh] md:min-h-[70vh] w-full overflow-hidden rounded-2xl border border-brand-border bg-[#0f0e0d] text-white shadow-2xl">
      {/* Subtle Ken Burns Background */}
      <motion.img
        src={data.coverImageUrl}
        alt={data.title}
        initial={{ scale: 1.08, opacity: 0.7 }}
        animate={{ scale: 1.0, opacity: 1 }}
        transition={{ duration: 8, ease: 'easeOut' }}
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Editorial Gradient Scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 flex min-h-[68vh] md:min-h-[70vh] flex-col justify-between p-6 sm:p-10 md:p-14 lg:p-16">
        {/* Top Metadata Row */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-white/20 pb-5"
        >
          <span className="text-xs font-medium uppercase tracking-[0.26em] text-white/85">
            {data.eyebrow}
          </span>
          <span
            className="rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wider backdrop-blur-md"
            style={{
              borderColor: 'color-mix(in srgb, var(--brand-accent) 60%, white)',
              backgroundColor: 'rgba(15, 14, 13, 0.55)',
            }}
          >
            {data.priceOrTag}
          </span>
        </motion.div>

        {/* Bottom Hero Typography */}
        <div className="max-w-3xl space-y-6 pt-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-white/80"
          >
            <MapPin className="h-3.5 w-3.5 text-brand-accent" />
            <span>{data.location}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35 }}
            className="font-display text-5xl font-normal leading-[0.98] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl"
          >
            {data.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.48 }}
            className="max-w-xl text-sm leading-relaxed text-white/85 sm:text-base md:text-lg"
          >
            {data.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.6 }}
            className="pt-2"
          >
            <button
              type="button"
              onClick={onExplore}
              className="group inline-flex items-center gap-3 rounded-full bg-brand-accent px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-lg transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <span>{data.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
