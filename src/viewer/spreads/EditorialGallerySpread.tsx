import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Expand, X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { EditorialGallerySpreadData } from '../../types/booklet';

interface EditorialGallerySpreadProps {
  data: EditorialGallerySpreadData;
}

export function EditorialGallerySpread({ data }: EditorialGallerySpreadProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % data.images.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + data.images.length) % data.images.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, data.images.length]);

  return (
    <section className="rounded-2xl border border-brand-border bg-brand-surface p-6 sm:p-10 md:p-14 shadow-sm">
      {/* Header + Narrative */}
      <div className="grid gap-8 border-b border-brand-border pb-10 lg:grid-cols-12 lg:items-end">
        <div className="space-y-4 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-accent">
            {data.sectionNumber}
          </p>
          <h2 className="font-display text-3xl font-normal leading-tight text-brand-text sm:text-4xl md:text-5xl">
            {data.heading}
          </h2>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
            {data.narrative}
          </p>
          {data.quote && (
            <blockquote className="border-l-2 border-brand-accent pl-4 font-display text-lg italic text-brand-text">
              {data.quote}
            </blockquote>
          )}
        </div>
      </div>

      {/* Asymmetric Masonry Grid */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12">
        {data.images.map((img, idx) => {
          const spanClass =
            idx === 0
              ? 'lg:col-span-7 lg:row-span-2'
              : idx === 1
                ? 'lg:col-span-5'
                : idx === 2
                  ? 'lg:col-span-5'
                  : 'sm:col-span-2 lg:col-span-12';

          const heightClass =
            idx === 0
              ? 'h-72 sm:h-80 lg:h-full lg:min-h-[460px]'
              : idx === 3
                ? 'h-64 sm:h-72 lg:h-80'
                : 'h-64 lg:h-full lg:min-h-[220px]';

          return (
            <motion.figure
              key={img.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              className={`group relative overflow-hidden rounded-xl border border-brand-border bg-brand-bg ${spanClass}`}
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`relative block w-full overflow-hidden text-left ${heightClass}`}
                aria-label={`Zoom image: ${img.caption}`}
              >
                <img
                  src={img.url}
                  alt={img.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-95" />

                <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-transform group-hover:scale-105">
                  <Expand className="h-4 w-4" />
                </span>

                <figcaption className="absolute bottom-0 left-0 right-0 p-4 text-xs font-medium tracking-wide text-white/95 sm:text-sm">
                  {img.caption}
                </figcaption>
              </button>
            </motion.figure>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 sm:p-8 backdrop-blur-sm"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(
                  (lightboxIndex - 1 + data.images.length) % data.images.length
                );
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <motion.div
              key={data.images[lightboxIndex].id}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[86vh] max-w-5xl overflow-hidden rounded-xl"
            >
              <img
                src={data.images[lightboxIndex].url}
                alt={data.images[lightboxIndex].caption}
                className="max-h-[78vh] w-auto rounded-lg object-contain mx-auto"
              />
              <p className="mt-3 text-center text-sm text-white/85">
                {data.images[lightboxIndex].caption}
              </p>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex + 1) % data.images.length);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
