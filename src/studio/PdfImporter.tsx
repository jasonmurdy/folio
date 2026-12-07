import {
  useState,
  useRef,
  type ChangeEvent,
  type DragEvent,
  type MouseEvent,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Upload,
  FileText,
  Link2,
  Play,
  Info,
  Trash2,
  Sparkles,
  Check,
  MapPin,
  Loader2,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { Hotspot, HotspotKind, PdfPage } from '../types/booklet';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfImporterProps {
  open: boolean;
  initialPages?: PdfPage[];
  initialTitle?: string;
  onApply: (pages: PdfPage[], title: string) => void;
  onClose: () => void;
}

const HOTSPOT_KINDS: {
  kind: HotspotKind;
  label: string;
  hint: string;
}[] = [
  {
    kind: 'external_link',
    label: 'External Link',
    hint: 'Opens a URL in a new tab',
  },
  {
    kind: 'media_modal',
    label: 'Video / 3D Tour',
    hint: 'Opens an embedded player modal',
  },
  {
    kind: 'info_popover',
    label: 'Info Popover',
    hint: 'Shows a floating detail card',
  },
];

function createSampleBrochurePages(): PdfPage[] {
  const templates = [
    {
      num: 1,
      bg: '#161412',
      fg: '#faf8f5',
      accent: '#a67852',
      eyebrow: 'PRIVATE OFFERING · BROCHURE',
      title: 'The Solitude\nCollection',
      subtitle: 'Architectural Coastal Residences · 2026 Edition',
      hotspots: [
        {
          id: 'hs-sample-1',
          xPercent: 50,
          yPercent: 74,
          kind: 'info_popover' as const,
          title: 'Private Portfolio Edition',
          description:
            'Click any pulsing hotspot across this flipbook to explore links, virtual tours, and architectural notes.',
        },
      ],
    },
    {
      num: 2,
      bg: '#faf8f5',
      fg: '#141414',
      accent: '#a67852',
      eyebrow: '01 · ARCHITECTURAL PROGRAM',
      title: 'Limestone &\nHorizon Glass',
      subtitle: '8,450 sq ft · 6 Suites · 72 ft Ocean Frontage · Zero-Edge Pool',
      hotspots: [
        {
          id: 'hs-sample-2',
          xPercent: 68,
          yPercent: 48,
          kind: 'media_modal' as const,
          title: 'Watch Architectural Film',
          targetUrl: 'https://www.youtube.com/embed/ysz5S6PUM-U',
          description: 'High-definition walkthrough of the main salon and terrace.',
        },
      ],
    },
    {
      num: 3,
      bg: '#f4f0ea',
      fg: '#141414',
      accent: '#a67852',
      eyebrow: '02 · INTERIORS & MATERIALS',
      title: 'Honed Travertine\n& White Oak',
      subtitle: 'Custom Italian millwork, Lutron HomeWorks lighting, 750-bottle wine vault.',
      hotspots: [
        {
          id: 'hs-sample-3',
          xPercent: 32,
          yPercent: 56,
          kind: 'info_popover' as const,
          title: 'Roman Travertine Finish',
          description:
            'All interior flooring and the monolithic kitchen island are book-matched honed Roman travertine.',
        },
      ],
    },
    {
      num: 4,
      bg: '#141414',
      fg: '#faf8f5',
      accent: '#a67852',
      eyebrow: '03 · PRIVATE REPRESENTATION',
      title: 'Schedule a\nPrivate Viewing',
      subtitle: 'Vanguard Atelier Estates · Malibu, California',
      hotspots: [
        {
          id: 'hs-sample-4',
          xPercent: 50,
          yPercent: 66,
          kind: 'external_link' as const,
          title: 'Visit Agency Portfolio',
          targetUrl: 'https://example.com',
          description: 'Explore additional private listings.',
        },
      ],
    },
  ];

  return templates.map((tpl) => {
    const canvas = document.createElement('canvas');
    const width = 900;
    const height = 1165;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = tpl.bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural frame
      ctx.strokeStyle = tpl.accent;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2;
      ctx.strokeRect(48, 48, width - 96, height - 96);
      ctx.globalAlpha = 1;

      // Eyebrow
      ctx.fillStyle = tpl.accent;
      ctx.font = '600 20px Inter, sans-serif';
      ctx.fillText(tpl.eyebrow, 96, 150);

      // Title
      ctx.fillStyle = tpl.fg;
      ctx.font = '400 76px Georgia, serif';
      tpl.title.split('\n').forEach((line, i) => {
        ctx.fillText(line, 96, 270 + i * 92);
      });

      // Decorative architectural block
      ctx.fillStyle = tpl.accent;
      ctx.globalAlpha = 0.14;
      ctx.fillRect(96, 460, width - 192, 340);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = tpl.accent;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(96, 460, width - 192, 340);

      // Subtitle
      ctx.fillStyle = tpl.fg;
      ctx.globalAlpha = 0.78;
      ctx.font = '400 26px Inter, sans-serif';
      ctx.fillText(tpl.subtitle, 96, 890, width - 192);
      ctx.globalAlpha = 1;

      // Footer page number
      ctx.fillStyle = tpl.accent;
      ctx.font = '600 18px Inter, sans-serif';
      ctx.fillText(`PAGE 0${tpl.num}`, width - 190, height - 86);
    }

    return {
      pageNumber: tpl.num,
      imageUrl: canvas.toDataURL('image/webp', 0.9),
      width,
      height,
      hotspots: tpl.hotspots,
    };
  });
}

export function PdfImporter({
  open,
  initialPages = [],
  initialTitle = '',
  onApply,
  onClose,
}: PdfImporterProps) {
  const [pages, setPages] = useState<PdfPage[]>(initialPages);
  const [docTitle, setDocTitle] = useState(
    initialTitle || 'Imported PDF Booklet'
  );
  const [selectedPageIdx, setSelectedPageIdx] = useState(0);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activePage = pages[selectedPageIdx];
  const selectedHotspot = activePage?.hotspots.find(
    (h) => h.id === selectedHotspotId
  );

  const processPdfFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setErrorMsg('Please select a valid .pdf document.');
      return;
    }

    setErrorMsg(null);
    setIsProcessing(true);
    setProgress({ current: 0, total: 0 });

    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;
      setProgress({ current: 0, total: numPages });

      const rasterized: PdfPage[] = [];

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const baseViewport = page.getViewport({ scale: 1 });
        // Target crisp ~1200px width for fast, sharp WebP pages
        const targetScale = Math.min(2.0, Math.max(1.2, 1200 / baseViewport.width));
        const viewport = page.getViewport({ scale: targetScale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Could not initialize 2D canvas context.');
        }

        await page.render({
          canvasContext: ctx,
          viewport,
          canvas,
        }).promise;

        const webpDataUrl = canvas.toDataURL('image/webp', 0.86);
        rasterized.push({
          pageNumber: pageNum,
          imageUrl: webpDataUrl,
          width: canvas.width,
          height: canvas.height,
          hotspots: [],
        });

        setProgress({ current: pageNum, total: numPages });
      }

      const cleanTitle = file.name.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ');
      setDocTitle(cleanTitle || 'Imported PDF Booklet');
      setPages(rasterized);
      setSelectedPageIdx(0);
      setSelectedHotspotId(null);
    } catch (err) {
      console.error('PDF rasterization failed:', err);
      setErrorMsg(
        err instanceof Error
          ? `Could not process PDF: ${err.message}`
          : 'Could not process this PDF file.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processPdfFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processPdfFile(file);
  };

  const handleCanvasClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!activePage) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = Math.max(
      2,
      Math.min(98, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const yPercent = Math.max(
      2,
      Math.min(98, ((e.clientY - rect.top) / rect.height) * 100)
    );

    const newHotspot: Hotspot = {
      id: `hs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      xPercent: Number(xPercent.toFixed(1)),
      yPercent: Number(yPercent.toFixed(1)),
      kind: 'info_popover',
      title: `Hotspot ${activePage.hotspots.length + 1}`,
      description: 'Add details, pricing, or architectural notes here.',
      targetUrl: '',
    };

    setPages((prev) =>
      prev.map((p, idx) =>
        idx === selectedPageIdx
          ? { ...p, hotspots: [...p.hotspots, newHotspot] }
          : p
      )
    );
    setSelectedHotspotId(newHotspot.id);
  };

  const updateHotspot = (hotspotId: string, patch: Partial<Hotspot>) => {
    setPages((prev) =>
      prev.map((p, idx) =>
        idx === selectedPageIdx
          ? {
              ...p,
              hotspots: p.hotspots.map((h) =>
                h.id === hotspotId ? { ...h, ...patch } : h
              ),
            }
          : p
      )
    );
  };

  const deleteHotspot = (hotspotId: string) => {
    setPages((prev) =>
      prev.map((p, idx) =>
        idx === selectedPageIdx
          ? { ...p, hotspots: p.hotspots.filter((h) => h.id !== hotspotId) }
          : p
      )
    );
    if (selectedHotspotId === hotspotId) {
      setSelectedHotspotId(null);
    }
  };

  const handleLoadSample = () => {
    const sample = createSampleBrochurePages();
    setPages(sample);
    setDocTitle('The Solitude Collection — Sample PDF');
    setSelectedPageIdx(0);
    setSelectedHotspotId(sample[0]?.hotspots[0]?.id ?? null);
    setErrorMsg(null);
  };

  const totalHotspots = pages.reduce((acc, p) => acc + p.hotspots.length, 0);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.24 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface text-brand-text shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-border px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-accent/15 text-brand-accent">
                  <FileText className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold leading-none sm:text-2xl">
                    PDF-to-Flipbook Studio
                  </h2>
                  <p className="mt-1 text-xs text-brand-muted">
                    Upload any PDF, rasterize to WebP, and click pages to drop interactive hotspots
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {pages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-bg px-3.5 py-1.5 text-xs font-medium text-brand-text transition hover:border-brand-accent"
                  >
                    <Upload className="h-3.5 w-3.5 text-brand-accent" />
                    <span>Replace PDF</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close PDF Studio"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border text-brand-muted hover:text-brand-text"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-hidden">
              {isProcessing ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                  <Loader2 className="h-10 w-10 animate-spin text-brand-accent" />
                  <div className="space-y-1">
                    <p className="font-display text-2xl text-brand-text">
                      Converting PDF Pages to WebP...
                    </p>
                    <p className="text-sm text-brand-muted">
                      {progress.total > 0
                        ? `Rendering page ${progress.current} of ${progress.total}`
                        : 'Reading document structure...'}
                    </p>
                  </div>
                  {progress.total > 0 && (
                    <div className="h-2 w-64 overflow-hidden rounded-full bg-brand-border">
                      <div
                        className="h-full rounded-full bg-brand-accent transition-all duration-200"
                        style={{
                          width: `${Math.round((progress.current / progress.total) * 100)}%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              ) : pages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center p-6 sm:p-10">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`flex w-full max-w-xl flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition ${
                      isDragging
                        ? 'border-brand-accent bg-brand-accent/10'
                        : 'border-brand-border bg-brand-bg/60 hover:border-brand-accent/60'
                    }`}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-accent/15 text-brand-accent">
                      <Upload className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 font-display text-2xl text-brand-text">
                      Drop your PDF brochure here
                    </h3>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-brand-muted sm:text-sm">
                      Pages are converted locally in your browser to crisp WebP images with zero upload wait.
                    </p>

                    {errorMsg && (
                      <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-600">
                        {errorMsg}
                      </p>
                    )}

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:brightness-110"
                      >
                        <Upload className="h-4 w-4" />
                        <span>Choose PDF File</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleLoadSample}
                        className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-surface px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-brand-text transition hover:border-brand-accent"
                      >
                        <Sparkles className="h-4 w-4 text-brand-accent" />
                        <span>Try 4-Page Sample</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid h-full grid-cols-1 overflow-y-auto md:overflow-hidden md:grid-cols-12">
                  {/* Left: Page Thumbnails */}
                  <div className="flex gap-2 overflow-x-auto border-b border-brand-border bg-brand-bg/50 p-3 md:col-span-2 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
                    {pages.map((page, idx) => {
                      const isActive = idx === selectedPageIdx;
                      return (
                        <button
                          key={page.pageNumber}
                          type="button"
                          onClick={() => {
                            setSelectedPageIdx(idx);
                            setSelectedHotspotId(page.hotspots[0]?.id ?? null);
                          }}
                          className={`group relative shrink-0 overflow-hidden rounded-lg border-2 transition md:w-full ${
                            isActive
                              ? 'border-brand-accent shadow-sm'
                              : 'border-transparent hover:border-brand-border'
                          }`}
                        >
                          <img
                            src={page.imageUrl}
                            alt={`Page ${page.pageNumber}`}
                            className="h-20 w-16 object-cover md:h-auto md:w-full"
                          />
                          <div className="flex items-center justify-between bg-brand-surface px-2 py-1 text-[10px] font-medium text-brand-muted">
                            <span>Pg {page.pageNumber}</span>
                            {page.hotspots.length > 0 && (
                              <span className="rounded-full bg-brand-accent/15 px-1.5 text-[10px] font-semibold text-brand-accent">
                                {page.hotspots.length}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Center: Visual Hotspot Placement Canvas */}
                  <div className="flex flex-col items-center justify-center overflow-y-auto bg-brand-bg p-4 sm:p-6 md:col-span-6">
                    <div className="mb-3 flex items-center gap-2 rounded-full border border-brand-border bg-brand-surface px-3.5 py-1.5 text-xs text-brand-muted">
                      <MapPin className="h-3.5 w-3.5 text-brand-accent" />
                      <span>
                        Click anywhere on Page {activePage?.pageNumber} to drop a hotspot
                      </span>
                    </div>

                    {activePage && (
                      <div
                        onClick={handleCanvasClick}
                        className="relative max-h-[64vh] cursor-crosshair overflow-hidden rounded-xl border border-brand-border bg-white shadow-lg"
                      >
                        <img
                          src={activePage.imageUrl}
                          alt={`Page ${activePage.pageNumber}`}
                          className="block max-h-[64vh] w-auto select-none object-contain"
                          draggable={false}
                        />

                        {activePage.hotspots.map((hs, idx) => {
                          const isSelected = hs.id === selectedHotspotId;
                          return (
                            <button
                              key={hs.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedHotspotId(hs.id);
                              }}
                              style={{
                                left: `${hs.xPercent}%`,
                                top: `${hs.yPercent}%`,
                              }}
                              title={hs.title}
                              className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-lg transition-transform ${
                                isSelected
                                  ? 'scale-125 bg-brand-accent ring-4 ring-brand-accent/35'
                                  : 'bg-brand-accent/90 hover:scale-110'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right: Hotspot Inspector */}
                  <div className="flex flex-col overflow-y-auto border-t border-brand-border bg-brand-surface p-5 md:col-span-4 md:border-l md:border-t-0">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
                          Booklet Title
                        </label>
                        <input
                          type="text"
                          value={docTitle}
                          onChange={(e) => setDocTitle(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text outline-none focus:border-brand-accent"
                        />
                      </div>

                      <div className="border-t border-brand-border pt-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                            Page {activePage?.pageNumber} Hotspots (
                            {activePage?.hotspots.length ?? 0})
                          </h3>
                        </div>

                        {selectedHotspot ? (
                          <div className="mt-3 space-y-3 rounded-xl border border-brand-border bg-brand-bg p-3.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-mono text-brand-muted">
                                X: {selectedHotspot.xPercent}% · Y:{' '}
                                {selectedHotspot.yPercent}%
                              </span>
                              <button
                                type="button"
                                onClick={() => deleteHotspot(selectedHotspot.id)}
                                className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>

                            {/* Hotspot Kind Selector */}
                            <div className="grid grid-cols-3 gap-1.5">
                              {HOTSPOT_KINDS.map((item) => {
                                const active = selectedHotspot.kind === item.kind;
                                return (
                                  <button
                                    key={item.kind}
                                    type="button"
                                    onClick={() =>
                                      updateHotspot(selectedHotspot.id, {
                                        kind: item.kind,
                                      })
                                    }
                                    className={`flex flex-col items-center gap-1 rounded-lg border p-2 text-[10px] font-semibold transition ${
                                      active
                                        ? 'border-brand-accent bg-brand-accent/15 text-brand-accent'
                                        : 'border-brand-border bg-brand-surface text-brand-muted hover:text-brand-text'
                                    }`}
                                  >
                                    {item.kind === 'external_link' && (
                                      <Link2 className="h-3.5 w-3.5" />
                                    )}
                                    {item.kind === 'media_modal' && (
                                      <Play className="h-3.5 w-3.5" />
                                    )}
                                    {item.kind === 'info_popover' && (
                                      <Info className="h-3.5 w-3.5" />
                                    )}
                                    <span className="text-center leading-tight">
                                      {item.label}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            <div>
                              <label className="block text-[11px] font-medium text-brand-muted">
                                Label / Title
                              </label>
                              <input
                                type="text"
                                value={selectedHotspot.title}
                                onChange={(e) =>
                                  updateHotspot(selectedHotspot.id, {
                                    title: e.target.value,
                                  })
                                }
                                className="mt-1 w-full rounded-lg border border-brand-border bg-brand-surface px-2.5 py-1.5 text-xs text-brand-text outline-none focus:border-brand-accent"
                              />
                            </div>

                            {(selectedHotspot.kind === 'external_link' ||
                              selectedHotspot.kind === 'media_modal') && (
                              <div>
                                <label className="block text-[11px] font-medium text-brand-muted">
                                  {selectedHotspot.kind === 'media_modal'
                                    ? 'Video / 3D Tour Embed URL'
                                    : 'Destination URL'}
                                </label>
                                <input
                                  type="url"
                                  placeholder="https://..."
                                  value={selectedHotspot.targetUrl ?? ''}
                                  onChange={(e) =>
                                    updateHotspot(selectedHotspot.id, {
                                      targetUrl: e.target.value,
                                    })
                                  }
                                  className="mt-1 w-full rounded-lg border border-brand-border bg-brand-surface px-2.5 py-1.5 text-xs text-brand-text outline-none focus:border-brand-accent"
                                />
                              </div>
                            )}

                            <div>
                              <label className="block text-[11px] font-medium text-brand-muted">
                                Description / Popover Copy
                              </label>
                              <textarea
                                rows={2}
                                value={selectedHotspot.description ?? ''}
                                onChange={(e) =>
                                  updateHotspot(selectedHotspot.id, {
                                    description: e.target.value,
                                  })
                                }
                                className="mt-1 w-full rounded-lg border border-brand-border bg-brand-surface px-2.5 py-1.5 text-xs text-brand-text outline-none focus:border-brand-accent"
                              />
                            </div>
                          </div>
                        ) : (
                          <p className="mt-3 rounded-xl border border-dashed border-brand-border p-4 text-center text-xs text-brand-muted">
                            Click anywhere on the page preview to place an interactive hotspot pin.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border px-5 py-3.5 sm:px-6">
              <div className="text-xs text-brand-muted">
                {pages.length > 0 ? (
                  <span>
                    {pages.length} {pages.length === 1 ? 'page' : 'pages'} ready ·{' '}
                    {totalHotspots} interactive{' '}
                    {totalHotspots === 1 ? 'hotspot' : 'hotspots'}
                  </span>
                ) : (
                  <span>Supports standard multi-page PDF brochures & lookbooks</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-brand-border px-4 py-2 text-xs font-medium text-brand-muted hover:text-brand-text"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={pages.length === 0 || isProcessing}
                  onClick={() => onApply(pages, docTitle)}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:brightness-110 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Open in Flipbook Viewer</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
