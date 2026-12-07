import { useState, useMemo } from 'react';
import { Puck, type Data } from '@measured/puck';
import '@measured/puck/puck.css';
import {
  Eye,
  Pencil,
  Palette,
  Check,
  ArrowLeft,
} from 'lucide-react';
import type { Booklet, BrandTheme } from '../types/booklet';
import { applyBrandThemeVars } from '../lib/theme';
import {
  puckConfig,
  spreadsToPuckData,
  puckDataToSpreads,
} from '../studio/PuckConfig';
import { BrandSettings } from '../studio/BrandSettings';
import { BookletShell } from '../viewer/BookletShell';

interface EditorPageProps {
  booklet: Booklet;
  defaultTheme: BrandTheme;
  onSave: (updated: Booklet) => void;
  onExit: () => void;
}

export function EditorPage({
  booklet,
  defaultTheme,
  onSave,
  onExit,
}: EditorPageProps) {
  const [puckData, setPuckData] = useState<Data>(() =>
    spreadsToPuckData(booklet.spreads, booklet.title)
  );
  const [theme, setTheme] = useState<BrandTheme>(booklet.theme);
  const [previewLive, setPreviewLive] = useState(false);
  const [brandOpen, setBrandOpen] = useState(false);

  const liveBooklet: Booklet = useMemo(() => {
    const rootTitle =
      typeof puckData.root?.props?.title === 'string' &&
      puckData.root.props.title.trim()
        ? puckData.root.props.title
        : booklet.title;

    return {
      ...booklet,
      title: rootTitle,
      mode: 'web_native',
      theme,
      spreads: puckDataToSpreads(puckData),
      updatedAt: new Date().toISOString(),
    };
  }, [booklet, puckData, theme]);

  const themeVars = applyBrandThemeVars(theme);

  const handleSaveAndExit = () => {
    onSave(liveBooklet);
    onExit();
  };

  if (previewLive) {
    return (
      <div className="relative min-h-screen">
        {/* Live Preview Return Banner */}
        <div
          style={themeVars}
          className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-brand-border bg-[#141414] px-4 py-2.5 text-white sm:px-6"
        >
          <div className="flex items-center gap-2.5 text-xs">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            <span className="font-medium tracking-wide">
              Live Studio Preview — {liveBooklet.spreads.length} spreads
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBrandOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
            >
              <Palette className="h-3.5 w-3.5" />
              <span>Brand & Theme</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewLive(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Back to Editor</span>
            </button>
            <button
              type="button"
              onClick={handleSaveAndExit}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Save & Publish</span>
            </button>
          </div>
        </div>

        <BookletShell
          booklet={liveBooklet}
          onOpenBrandStudio={() => setBrandOpen(true)}
          studioDrawer={
            <BrandSettings
              open={brandOpen}
              theme={theme}
              onChange={setTheme}
              onReset={() => setTheme(defaultTheme)}
              onClose={() => setBrandOpen(false)}
            />
          }
        />
      </div>
    );
  }

  return (
    <div style={themeVars} className="min-h-screen bg-brand-bg text-brand-text">
      <Puck
        config={puckConfig}
        data={puckData}
        iframe={{ enabled: false }}
        headerTitle={liveBooklet.title}
        headerPath={`/${theme.customSlug || booklet.slug}`}
        onChange={(nextData) => setPuckData(nextData)}
        onPublish={handleSaveAndExit}
        overrides={{
          headerActions: () => (
            <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden lg:inline">Viewer</span>
              </button>

              <button
                type="button"
                onClick={() => setBrandOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-50"
              >
                <Palette className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                <span>Brand</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewLive(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-50"
              >
                <Eye className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                <span>Preview</span>
              </button>

              <button
                type="button"
                onClick={handleSaveAndExit}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand-accent px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
              >
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>Save & Publish</span>
              </button>
            </div>
          ),
        }}
      />

      <BrandSettings
        open={brandOpen}
        theme={theme}
        onChange={setTheme}
        onReset={() => setTheme(defaultTheme)}
        onClose={() => setBrandOpen(false)}
      />
    </div>
  );
}
