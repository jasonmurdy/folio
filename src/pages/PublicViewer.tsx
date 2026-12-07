import { useState, useEffect, lazy, Suspense } from 'react';
import { useParams } from 'react-router-dom';
import { MOCK_BOOKLET } from '../data/mockBooklet';
import type { Booklet, BrandTheme, PdfPage } from '../types/booklet';
import { BookletShell } from '../viewer/BookletShell';
import { getBookletBySlug, saveBooklet } from '../lib/supabase';
import { trackBookletEvent } from '../lib/analytics';

const BrandSettings = lazy(() =>
  import('../studio/BrandSettings').then((m) => ({ default: m.BrandSettings }))
);

const PdfImporter = lazy(() =>
  import('../studio/PdfImporter').then((m) => ({ default: m.PdfImporter }))
);

const EditorPage = lazy(() =>
  import('./EditorPage').then((m) => ({ default: m.EditorPage }))
);

export function PublicViewer() {
  const { slug } = useParams<{ slug?: string }>();
  const [booklet, setBooklet] = useState<Booklet>(MOCK_BOOKLET);
  const [visualStudioOpen, setVisualStudioOpen] = useState(false);
  const [brandStudioOpen, setBrandStudioOpen] = useState(false);
  const [pdfStudioOpen, setPdfStudioOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const targetSlug = slug || MOCK_BOOKLET.slug;
    void getBookletBySlug(targetSlug).then((found) => {
      if (!active) return;
      const loaded = found ?? MOCK_BOOKLET;
      setBooklet(loaded);
      trackBookletEvent({
        bookletId: loaded.id,
        eventType: 'page_view',
        pageIndex: 0,
      });
    });
    return () => {
      active = false;
    };
  }, [slug]);

  const persistBooklet = (next: Booklet) => {
    setBooklet(next);
    void saveBooklet(next).catch(() => {
      // Public viewers without auth keep local preview state
    });
  };

  const handleThemeChange = (nextTheme: BrandTheme) => {
    persistBooklet({
      ...booklet,
      theme: nextTheme,
    });
  };

  const handleResetTheme = () => {
    persistBooklet({
      ...booklet,
      theme: MOCK_BOOKLET.theme,
    });
  };

  const handleApplyPdf = (pages: PdfPage[], title: string) => {
    persistBooklet({
      ...booklet,
      title,
      mode: 'pdf_flipbook',
      pdfPages: pages,
    });
    setPdfStudioOpen(false);
  };

  const handleToggleSourceMode = () => {
    persistBooklet({
      ...booklet,
      mode: booklet.mode === 'pdf_flipbook' ? 'web_native' : 'pdf_flipbook',
    });
  };

  if (visualStudioOpen) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-brand-bg text-sm text-brand-muted">
            Loading Visual Booklet Studio...
          </div>
        }
      >
        <EditorPage
          booklet={booklet}
          defaultTheme={MOCK_BOOKLET.theme}
          onSave={persistBooklet}
          onExit={() => setVisualStudioOpen(false)}
        />
      </Suspense>
    );
  }

  return (
    <BookletShell
      booklet={booklet}
      showDashboardLink={true}
      onOpenVisualStudio={() => setVisualStudioOpen(true)}
      onOpenBrandStudio={() => setBrandStudioOpen(true)}
      onOpenPdfStudio={() => setPdfStudioOpen(true)}
      onToggleSourceMode={handleToggleSourceMode}
      hasPdfPages={(booklet.pdfPages?.length ?? 0) > 0}
      studioDrawer={
        <>
          {brandStudioOpen && (
            <Suspense fallback={null}>
              <BrandSettings
                open={brandStudioOpen}
                theme={booklet.theme}
                onChange={handleThemeChange}
                onReset={handleResetTheme}
                onClose={() => setBrandStudioOpen(false)}
              />
            </Suspense>
          )}
          {pdfStudioOpen && (
            <Suspense fallback={null}>
              <PdfImporter
                open={pdfStudioOpen}
                initialPages={booklet.pdfPages}
                initialTitle={
                  booklet.mode === 'pdf_flipbook' ? booklet.title : ''
                }
                onApply={handleApplyPdf}
                onClose={() => setPdfStudioOpen(false)}
              />
            </Suspense>
          )}
        </>
      }
    />
  );
}
