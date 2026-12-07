import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Compass, CheckCircle2 } from 'lucide-react';
import type { InteractiveMediaSpreadData } from '../../types/booklet';

interface InteractiveMediaSpreadProps {
  data: InteractiveMediaSpreadData;
}

export function InteractiveMediaSpread({ data }: InteractiveMediaSpreadProps) {
  const [embedLoaded, setEmbedLoaded] = useState(false);

  const mediaBadge =
    data.mediaType === '3d_tour'
      ? '3D Virtual Walkthrough'
      : data.mediaType === 'floor_plan'
        ? 'Interactive Floor Plan'
        : 'Architectural Film';

  return (
    <section className="rounded-2xl border border-brand-border bg-brand-surface p-6 sm:p-10 md:p-14 shadow-sm">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        {/* Left: Lazy-Loaded Aspect-Ratio Media Container */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7"
        >
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-brand-border bg-black shadow-lg">
            {embedLoaded ? (
              <iframe
                src={data.embedUrl}
                title={data.heading}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; xr-spatial-tracking"
                allowFullScreen
                className="h-full w-full border-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => setEmbedLoaded(true)}
                className="group relative block h-full w-full text-left"
              >
                <img
                  src={data.posterImageUrl}
                  alt={data.heading}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/40 transition-colors group-hover:bg-black/30" />

                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-black/60 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white backdrop-blur-md">
                  <Compass className="h-3.5 w-3.5 text-brand-accent" />
                  {mediaBadge}
                </span>

                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-accent text-white shadow-xl transition-transform duration-300 group-hover:scale-110">
                    <Play className="h-6 w-6 fill-current ml-0.5" />
                  </span>
                  <span className="rounded-full bg-black/60 px-4 py-1.5 text-xs font-medium tracking-wider text-white backdrop-blur-md">
                    Launch Interactive Experience
                  </span>
                </div>
              </button>
            )}
          </div>
        </motion.div>

        {/* Right: Property Specs & Highlights */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="space-y-6 lg:col-span-5"
        >
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-accent">
              {data.sectionNumber}
            </p>
            <h2 className="font-display text-3xl font-normal leading-tight text-brand-text sm:text-4xl">
              {data.heading}
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted">
              {data.description}
            </p>
          </div>

          {/* Key Specs Grid */}
          <div className="grid grid-cols-2 gap-3 border-y border-brand-border py-5">
            {data.specs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-lg bg-brand-bg/70 px-3.5 py-3 border border-brand-border/60"
              >
                <div className="text-[11px] uppercase tracking-[0.16em] text-brand-muted">
                  {spec.label}
                </div>
                <div className="mt-1 font-display text-xl font-medium text-brand-text">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>

          {/* Highlights */}
          {data.highlights.length > 0 && (
            <ul className="space-y-2.5">
              {data.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-brand-text/90"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </div>
    </section>
  );
}
