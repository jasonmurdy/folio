import { useState, lazy, Suspense, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  AlignVerticalSpaceAround,
  Share2,
  Check,
  Palette,
  Printer,
  FileUp,
  Layers,
  LayoutTemplate,
  LayoutGrid,
} from 'lucide-react';
import type { Booklet } from '../types/booklet';
import { applyBrandThemeVars } from '../lib/theme';
import { FlipbookEngine } from './FlipbookEngine';
import { ScrollEngine } from './ScrollEngine';

const PdfFlipbookEngine = lazy(() =>
  import('./PdfFlipbookEngine').then((m) => ({ default: m.PdfFlipbookEngine }))
);

export type ViewerDisplayMode = 'flip' | 'scroll';

interface BookletShellProps {
  booklet: Booklet;
  showDashboardLink?: boolean;
  onOpenVisualStudio?: () => void;
  onOpenBrandStudio?: () => void;
  onOpenPdfStudio?: () => void;
  onToggleSourceMode?: () => void;
  hasPdfPages?: boolean;
  studioDrawer?: ReactNode;
}

export function BookletShell({
  booklet,
  showDashboardLink = false,
  onOpenVisualStudio,
  onOpenBrandStudio,
  onOpenPdfStudio,
  onToggleSourceMode,
  hasPdfPages = false,
  studioDrawer,
}: BookletShellProps) {
  const [viewMode, setViewMode] = useState<ViewerDisplayMode>('flip');
  const [copied, setCopied] = useState(false);

  const themeVars = applyBrandThemeVars(booklet.theme);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/${booklet.theme.customSlug || booklet.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const isPdfMode =
    booklet.mode === 'pdf_flipbook' && (booklet.pdfPages?.length ?? 0) > 0;

  return (
    <div
      style={themeVars}
      className="min-h-screen bg-brand-bg text-brand-text transition-colors duration-300"
    >
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-brand-border bg-brand-surface/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand Identity */}
          <div className="flex min-w-0 items-center gap-3">
            {booklet.theme.logoUrl ? (
              <img
                src={booklet.theme.logoUrl}
                alt={booklet.theme.brandName}
                className="h-9 w-auto max-w-[120px] rounded object-contain"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-accent font-display text-sm font-semibold tracking-wider text-white shadow-sm">
                {booklet.theme.logoMarkText || 'IF'}
              </div>
            )}
            <div className="hidden min-w-0 sm:block">
              <div className="truncate font-display text-base font-semibold leading-tight text-brand-text sm:text-lg">
                {booklet.theme.brandName}
              </div>
              {booklet.theme.tagline && (
                <div className="hidden truncate text-[10px] uppercase tracking-[0.18em] text-brand-muted md:block">
                  {booklet.theme.tagline}
                </div>
              )}
            </div>
          </div>

          {/* Center: Flip vs Scroll Mode Switcher */}
          <div className="flex shrink-0 items-center rounded-full border border-brand-border bg-brand-bg p-0.5 sm:p-1">
            <button
              type="button"
              onClick={() => setViewMode('flip')}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'flip'
                  ? 'bg-brand-accent text-white shadow-sm'
                  : 'text-brand-muted hover:text-brand-text'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Flip</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('scroll')}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'scroll'
                  ? 'bg-brand-accent text-white shadow-sm'
                  : 'text-brand-muted hover:text-brand-text'
              }`}
            >
              <AlignVerticalSpaceAround className="h-3.5 w-3.5" />
              <span>Scroll</span>
            </button>
          </div>

          {/* Right: Dashboard, Visual Studio, Import PDF, Brand Studio, Share, Print */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {showDashboardLink && (
              <Link
                to="/dashboard"
                aria-label="Open Projects Dashboard"
                title="Projects Dashboard"
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-bg px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-brand-text transition hover:border-brand-accent hover:text-brand-accent"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-brand-accent" />
                <span className="hidden 2xl:inline">Dashboard</span>
              </Link>
            )}

            {onOpenVisualStudio && (
              <button
                type="button"
                onClick={onOpenVisualStudio}
                aria-label="Open Visual Studio Editor"
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-bg px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-brand-text transition hover:border-brand-accent hover:text-brand-accent"
              >
                <LayoutTemplate className="h-3.5 w-3.5 text-brand-accent" />
                <span className="hidden xl:inline">Visual Studio</span>
              </button>
            )}

            {onOpenPdfStudio && (
              <button
                type="button"
                onClick={onOpenPdfStudio}
                aria-label="Import PDF or Edit Hotspots"
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-bg px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-brand-text transition hover:border-brand-accent hover:text-brand-accent"
              >
                <FileUp className="h-3.5 w-3.5 text-brand-accent" />
                <span className="hidden lg:inline">
                  {isPdfMode ? 'Edit PDF & Hotspots' : 'Import PDF'}
                </span>
              </button>
            )}

            {onOpenBrandStudio && (
              <button
                type="button"
                onClick={onOpenBrandStudio}
                aria-label="Open Brand Studio"
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-accent/40 bg-brand-accent/10 px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-brand-accent transition hover:bg-brand-accent hover:text-white"
              >
                <Palette className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Brand Studio</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              aria-label="Copy client link"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-surface px-2.5 sm:px-3 py-1.5 text-xs font-medium text-brand-text transition hover:border-brand-accent"
              title="Copy client link"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-brand-muted" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center justify-center rounded-full border border-brand-border bg-brand-surface p-2 text-brand-muted transition hover:border-brand-accent hover:text-brand-text"
              title="Print / Save as PDF"
              aria-label="Print or save as PDF"
            >
              <Printer className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Optional Source Switcher Bar when a PDF has been uploaded */}
      {hasPdfPages && onToggleSourceMode && (
        <div className="border-b border-brand-border bg-brand-surface/60">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-brand-muted">
              <Layers className="h-3.5 w-3.5 text-brand-accent" />
              <span>
                Viewing:{' '}
                <strong className="font-semibold text-brand-text">
                  {isPdfMode ? `${booklet.title} (PDF Flipbook)` : 'Web-Native Editorial Booklet'}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleSourceMode}
              className="font-medium text-brand-accent hover:underline"
            >
              Switch to {isPdfMode ? 'Web-Native Booklet' : 'Uploaded PDF Flipbook'}
            </button>
          </div>
        </div>
      )}

      {/* Main Editorial Canvas */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {isPdfMode && booklet.pdfPages ? (
          <Suspense
            fallback={
              <div className="flex min-h-[60vh] items-center justify-center rounded-2xl border border-brand-border bg-brand-surface text-sm text-brand-muted">
                Loading tactile page-curl engine...
              </div>
            }
          >
            <PdfFlipbookEngine
              bookletId={booklet.id}
              pages={booklet.pdfPages}
              displayMode={viewMode}
            />
          </Suspense>
        ) : viewMode === 'flip' ? (
          <FlipbookEngine bookletId={booklet.id} spreads={booklet.spreads} />
        ) : (
          <ScrollEngine bookletId={booklet.id} spreads={booklet.spreads} />
        )}
      </main>

      {/* White-Label Footer */}
      <footer className="mt-8 border-t border-brand-border bg-brand-surface/60 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-brand-muted sm:flex-row sm:px-6 lg:px-8">
          <span>
            {booklet.theme.customFooterText || booklet.theme.brandName}
          </span>
          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] opacity-75">
              /{booklet.theme.customSlug || booklet.slug}
            </span>
            {booklet.theme.showPoweredBy && (
              <span className="text-[11px] opacity-70">
                Powered by Interactive Folio
              </span>
            )}
          </div>
        </div>
      </footer>

      {studioDrawer}
    </div>
  );
}
