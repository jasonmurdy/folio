import type { ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Upload,
  RotateCcw,
  Sparkles,
  Type,
  Globe,
  Palette,
} from 'lucide-react';
import type { BrandTheme, FontPairing } from '../types/booklet';
import { BRAND_PRESETS, FONT_PAIRING_MAP } from '../lib/theme';

interface BrandSettingsProps {
  open: boolean;
  theme: BrandTheme;
  onChange: (next: BrandTheme) => void;
  onReset: () => void;
  onClose: () => void;
}

export function BrandSettings({
  open,
  theme,
  onChange,
  onReset,
  onClose,
}: BrandSettingsProps) {
  const update = <K extends keyof BrandTheme>(key: K, value: BrandTheme[K]) => {
    onChange({ ...theme, [key]: value });
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        update('logoUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-brand-border bg-brand-surface text-brand-text shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-brand-border px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-accent/15 text-brand-accent">
                  <Palette className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold leading-none">
                    Brand & White-Label Studio
                  </h2>
                  <p className="mt-1 text-[11px] text-brand-muted">
                    Live CSS variable theming
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-border text-brand-muted hover:text-brand-text"
                aria-label="Close Brand Studio"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-7 overflow-y-auto px-6 py-5">
              {/* 1. Curated Presets */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-muted">
                  <Sparkles className="h-3.5 w-3.5 text-brand-accent" />
                  <span>Curated Palettes</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {BRAND_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChange({ ...theme, ...preset.theme })}
                      className="group rounded-xl border border-brand-border bg-brand-bg p-3 text-left transition hover:border-brand-accent"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-4 w-4 rounded-full border border-black/10"
                          style={{ backgroundColor: preset.theme.accent }}
                        />
                        <span
                          className="h-4 w-4 rounded-full border border-black/10"
                          style={{ backgroundColor: preset.theme.bg }}
                        />
                        <span className="text-xs font-semibold text-brand-text">
                          {preset.name}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-[11px] text-brand-muted">
                        {preset.description}
                      </p>
                    </button>
                  ))}
                </div>
              </section>

              {/* 2. Client Identity & Logo */}
              <section className="space-y-3 border-t border-brand-border pt-5">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-muted">
                  Client Identity & Logo
                </div>

                <div className="grid gap-3">
                  <div>
                    <label className="block text-xs font-medium text-brand-muted">
                      Brand / Brokerage Name
                    </label>
                    <input
                      type="text"
                      value={theme.brandName}
                      onChange={(e) => update('brandName', e.target.value)}
                      className="mt-1 w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text outline-none focus:border-brand-accent"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-brand-muted">
                        Tagline
                      </label>
                      <input
                        type="text"
                        value={theme.tagline ?? ''}
                        onChange={(e) => update('tagline', e.target.value)}
                        className="mt-1 w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text outline-none focus:border-brand-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-brand-muted">
                        Monogram
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        value={theme.logoMarkText ?? ''}
                        onChange={(e) =>
                          update('logoMarkText', e.target.value.toUpperCase())
                        }
                        className="mt-1 w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-center text-sm font-semibold text-brand-text outline-none focus:border-brand-accent"
                      />
                    </div>
                  </div>

                  {/* Logo Upload or URL */}
                  <div>
                    <label className="block text-xs font-medium text-brand-muted">
                      Logo Image (PNG, SVG, WebP)
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-xs font-medium text-brand-text transition hover:border-brand-accent">
                        <Upload className="h-3.5 w-3.5 text-brand-accent" />
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                      {theme.logoUrl && (
                        <button
                          type="button"
                          onClick={() => update('logoUrl', '')}
                          className="text-xs text-brand-muted underline hover:text-brand-text"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <input
                      type="url"
                      placeholder="Or paste logo image URL..."
                      value={theme.logoUrl?.startsWith('data:') ? '' : theme.logoUrl ?? ''}
                      onChange={(e) => update('logoUrl', e.target.value)}
                      className="mt-2 w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-1.5 text-xs text-brand-text outline-none focus:border-brand-accent"
                    />
                  </div>
                </div>
              </section>

              {/* 3. Custom Colors */}
              <section className="space-y-3 border-t border-brand-border pt-5">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-muted">
                  Color Tokens
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      ['accent', 'Accent'],
                      ['bg', 'Canvas Bg'],
                      ['surface', 'Card Surface'],
                      ['text', 'Primary Text'],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center justify-between rounded-lg border border-brand-border bg-brand-bg px-3 py-2"
                    >
                      <span className="text-xs font-medium text-brand-text">
                        {label}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-brand-muted">
                          {theme[key]}
                        </span>
                        <input
                          type="color"
                          value={theme[key]}
                          onChange={(e) => update(key, e.target.value)}
                          className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </section>

              {/* 4. Typography Pairing */}
              <section className="space-y-3 border-t border-brand-border pt-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-muted">
                  <Type className="h-3.5 w-3.5 text-brand-accent" />
                  <span>Typography Pairing</span>
                </div>
                <div className="space-y-2">
                  {(Object.keys(FONT_PAIRING_MAP) as FontPairing[]).map((key) => {
                    const item = FONT_PAIRING_MAP[key];
                    const selected = theme.fontPairing === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => update('fontPairing', key)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                          selected
                            ? 'border-brand-accent bg-brand-accent/10'
                            : 'border-brand-border bg-brand-bg hover:border-brand-accent/50'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-brand-text">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-brand-muted">
                            {item.preview}
                          </div>
                        </div>
                        <span
                          className="text-lg text-brand-text"
                          style={{ fontFamily: item.display }}
                        >
                          Aa
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 5. White-Label Routing & Attribution */}
              <section className="space-y-3 border-t border-brand-border pt-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-muted">
                  <Globe className="h-3.5 w-3.5 text-brand-accent" />
                  <span>White-Label & Slug</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-brand-muted">
                    Custom Booklet Slug
                  </label>
                  <div className="mt-1 flex items-center rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-sm">
                    <span className="text-brand-muted">/</span>
                    <input
                      type="text"
                      value={theme.customSlug}
                      onChange={(e) =>
                        update(
                          'customSlug',
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9-]/g, '-')
                        )
                      }
                      className="ml-1 w-full bg-transparent text-brand-text outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-brand-muted">
                    Footer Legal / Brand Line
                  </label>
                  <input
                    type="text"
                    value={theme.customFooterText ?? ''}
                    onChange={(e) => update('customFooterText', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text outline-none focus:border-brand-accent"
                  />
                </div>

                <label className="flex items-center justify-between rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2.5">
                  <span className="text-xs font-medium text-brand-text">
                    Show “Powered by Interactive Folio”
                  </span>
                  <input
                    type="checkbox"
                    checked={theme.showPoweredBy}
                    onChange={(e) => update('showPoweredBy', e.target.checked)}
                    className="h-4 w-4 accent-brand-accent"
                  />
                </label>
              </section>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between border-t border-brand-border px-6 py-4">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted hover:text-brand-text"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Default</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-brand-accent px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:brightness-110"
              >
                Done
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
