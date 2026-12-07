import {
  forwardRef,
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';
import HTMLFlipBook from 'react-pageflip';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Play,
  Info,
  X,
} from 'lucide-react';
import type { Hotspot, PdfPage } from '../types/booklet';
import { trackBookletEvent } from '../lib/analytics';

interface PageFlipInstance {
  pageFlip: () => {
    flipNext: () => void;
    flipPrev: () => void;
    turnToPage: (page: number) => void;
  };
}

interface FlipPageProps {
  page: PdfPage;
  onHotspotClick: (hotspot: Hotspot, pageIndex: number) => void;
}

const FlipPage = forwardRef<HTMLDivElement, FlipPageProps>(
  ({ page, onHotspotClick }, ref) => {
    return (
      <div
        ref={ref}
        className="relative h-full w-full overflow-hidden bg-white shadow-inner select-none"
      >
        <img
          src={page.imageUrl}
          alt={`Page ${page.pageNumber}`}
          className="h-full w-full object-contain bg-white"
          draggable={false}
        />

        {/* Animated Pulsing Hotspot Pins */}
        {page.hotspots.map((hotspot) => (
          <button
            key={hotspot.id}
            type="button"
            style={{
              left: `${hotspot.xPercent}%`,
              top: `${hotspot.yPercent}%`,
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onMouseUp={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onHotspotClick(hotspot, page.pageNumber - 1);
            }}
            aria-label={hotspot.title}
            title={hotspot.title}
            className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-brand-accent text-white shadow-lg ring-2 ring-white transition-transform hover:scale-115 focus:outline-none"
          >
            <span className="absolute inset-0 rounded-full bg-brand-accent opacity-60 animate-ping" />
            <span className="relative z-10 flex items-center justify-center">
              {hotspot.kind === 'external_link' && (
                <ExternalLink className="h-3.5 w-3.5" />
              )}
              {hotspot.kind === 'media_modal' && (
                <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
              )}
              {hotspot.kind === 'info_popover' && (
                <Info className="h-4 w-4" />
              )}
            </span>

            {/* Hover Tooltip */}
            <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/85 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
              {hotspot.title}
            </span>
          </button>
        ))}

        {/* Subtle Page Number Watermark */}
        <div className="pointer-events-none absolute bottom-2 right-3 rounded bg-black/45 px-2 py-0.5 text-[10px] font-medium text-white/90">
          {page.pageNumber}
        </div>
      </div>
    );
  }
);
FlipPage.displayName = 'FlipPage';

interface PdfFlipbookEngineProps {
  bookletId: string;
  pages: PdfPage[];
  displayMode: 'flip' | 'scroll';
}

export function PdfFlipbookEngine({
  bookletId,
  pages,
  displayMode,
}: PdfFlipbookEngineProps) {
  const bookRef = useRef<PageFlipInstance | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null);

  const firstPage = pages[0];
  const baseWidth = firstPage ? Math.min(560, Math.max(360, Math.round(firstPage.width * 0.55))) : 480;
  const aspectRatio = firstPage ? firstPage.height / firstPage.width : 1.294;
  const baseHeight = Math.round(baseWidth * aspectRatio);

  const flipPrev = useCallback(() => {
    bookRef.current?.pageFlip()?.flipPrev();
  }, []);

  const flipNext = useCallback(() => {
    bookRef.current?.pageFlip()?.flipNext();
  }, []);

  useEffect(() => {
    if (displayMode !== 'flip') return;
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'Escape') setActiveHotspot(null);
      if (e.key === 'ArrowRight') flipNext();
      if (e.key === 'ArrowLeft') flipPrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [displayMode, flipNext, flipPrev]);

  const handleHotspotClick = (hotspot: Hotspot, pageIndex: number) => {
    trackBookletEvent({
      bookletId,
      eventType: 'hotspot_click',
      pageIndex,
      metadata: { hotspotId: hotspot.id, kind: hotspot.kind, title: hotspot.title },
    });

    if (hotspot.kind === 'external_link' && hotspot.targetUrl) {
      window.open(hotspot.targetUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setActiveHotspot(hotspot);
  };

  if (pages.length === 0) return null;

  return (
    <div className="space-y-6">
      {displayMode === 'flip' ? (
        <>
          {/* Tactile Page-Curl Stage */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-brand-border bg-brand-surface/70 px-3 py-6 sm:px-8 sm:py-10 shadow-sm overflow-hidden">
            <div className="w-full max-w-5xl flex justify-center">
              <HTMLFlipBook
                ref={bookRef as never}
                width={baseWidth}
                height={baseHeight}
                size="stretch"
                minWidth={280}
                maxWidth={680}
                minHeight={340}
                maxHeight={880}
                maxShadowOpacity={0.45}
                showCover={true}
                mobileScrollSupport={true}
                drawShadow={true}
                flippingTime={650}
                usePortrait={true}
                startZIndex={0}
                autoSize={true}
                clickEventForward={false}
                useMouseEvents={true}
                swipeDistance={30}
                showPageCorners={true}
                disableFlipByClick={false}
                startPage={0}
                className="shadow-2xl"
                style={{}}
                onFlip={(e: { data: number }) => {
                  setCurrentPage(e.data);
                  trackBookletEvent({
                    bookletId,
                    eventType: 'page_view',
                    pageIndex: e.data,
                  });
                }}
              >
                {pages.map((page) => (
                  <FlipPage
                    key={page.pageNumber}
                    page={page}
                    onHotspotClick={handleHotspotClick}
                  />
                ))}
              </HTMLFlipBook>
            </div>
            <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-brand-muted">
              Drag corners, swipe, or use arrow keys to turn pages
            </p>
          </div>

          {/* Bottom Flip Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-border bg-brand-surface px-5 py-3.5 shadow-sm">
            <button
              type="button"
              onClick={flipPrev}
              disabled={currentPage === 0}
              aria-label="Previous page"
              className="inline-flex items-center gap-2 rounded-full border border-brand-border px-4 py-2 text-xs font-medium uppercase tracking-wider text-brand-text transition hover:border-brand-accent disabled:opacity-35 disabled:pointer-events-none"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <span className="text-xs font-medium tabular-nums text-brand-muted">
              Page {String(currentPage + 1).padStart(2, '0')} /{' '}
              {String(pages.length).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={flipNext}
              disabled={currentPage >= pages.length - 1}
              aria-label="Next page"
              className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:brightness-110 disabled:opacity-35 disabled:pointer-events-none"
            >
              <span className="hidden sm:inline">Next Page</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </>
      ) : (
        /* Scroll Mode for PDF Pages */
        <div className="mx-auto max-w-3xl space-y-8">
          {pages.map((page) => (
            <div
              key={page.pageNumber}
              className="relative overflow-hidden rounded-2xl border border-brand-border bg-white shadow-md"
            >
              <img
                src={page.imageUrl}
                alt={`Page ${page.pageNumber}`}
                loading="lazy"
                className="block w-full h-auto"
              />
              {page.hotspots.map((hotspot) => (
                <button
                  key={hotspot.id}
                  type="button"
                  style={{
                    left: `${hotspot.xPercent}%`,
                    top: `${hotspot.yPercent}%`,
                  }}
                  onClick={() => handleHotspotClick(hotspot, page.pageNumber - 1)}
                  aria-label={hotspot.title}
                  title={hotspot.title}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-brand-accent text-white shadow-lg ring-2 ring-white transition-transform hover:scale-115"
                >
                  <span className="absolute inset-0 rounded-full bg-brand-accent opacity-60 animate-ping" />
                  <span className="relative z-10">
                    {hotspot.kind === 'external_link' && (
                      <ExternalLink className="h-3.5 w-3.5" />
                    )}
                    {hotspot.kind === 'media_modal' && (
                      <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                    )}
                    {hotspot.kind === 'info_popover' && (
                      <Info className="h-4 w-4" />
                    )}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Hotspot Modal / Info Popover */}
      <AnimatePresence>
        {activeHotspot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveHotspot(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full overflow-hidden rounded-2xl border border-brand-border bg-brand-surface text-brand-text shadow-2xl ${
                activeHotspot.kind === 'media_modal' ? 'max-w-3xl' : 'max-w-md'
              }`}
            >
              <div className="flex items-center justify-between border-b border-brand-border px-5 py-4">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-accent">
                    {activeHotspot.kind === 'media_modal'
                      ? 'Interactive Media'
                      : 'Architectural Note'}
                  </span>
                  <h3 className="font-display text-2xl font-medium">
                    {activeHotspot.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveHotspot(null)}
                  aria-label="Close hotspot modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-border text-brand-muted hover:text-brand-text"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                {activeHotspot.kind === 'media_modal' &&
                  activeHotspot.targetUrl && (
                    <div className="aspect-video w-full overflow-hidden rounded-xl border border-brand-border bg-black">
                      <iframe
                        src={activeHotspot.targetUrl}
                        title={activeHotspot.title}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; xr-spatial-tracking"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                  )}

                {activeHotspot.description && (
                  <p className="text-sm leading-relaxed text-brand-muted">
                    {activeHotspot.description}
                  </p>
                )}

                {activeHotspot.kind === 'external_link' &&
                  activeHotspot.targetUrl && (
                    <a
                      href={activeHotspot.targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                    >
                      <span>Open Link</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
