import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { Booklet } from '../types/booklet';
import { listBooklets, deriveClientSlug } from '../lib/supabase';
import { applyBrandThemeVars } from '../lib/theme';
import { MOCK_BOOKLET } from '../data/mockBooklet';

export function BookshelfPage() {
  const { clientSlug } = useParams<{ clientSlug: string }>();
  const [booklets, setBooklets] = useState<Booklet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void listBooklets().then((items) => {
      const published = items.filter((b) => b.isPublished);
      const matched = clientSlug
        ? published.filter(
            (b) => deriveClientSlug(b.theme.brandName) === clientSlug
          )
        : published;
      setBooklets(matched.length > 0 ? matched : published);
      setLoading(false);
    });
  }, [clientSlug]);

  const brandTheme = booklets[0]?.theme ?? MOCK_BOOKLET.theme;
  const themeVars = applyBrandThemeVars(brandTheme);

  return (
    <div
      style={themeVars}
      className="min-h-screen bg-brand-bg text-brand-text transition-colors"
    >
      {/* White-Labeled Bookshelf Header */}
      <header className="border-b border-brand-border bg-brand-surface/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {brandTheme.logoUrl ? (
              <img
                src={brandTheme.logoUrl}
                alt={brandTheme.brandName}
                className="h-10 w-auto max-w-[140px] object-contain"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-accent font-display text-sm font-semibold text-white">
                {brandTheme.logoMarkText || 'IF'}
              </div>
            )}
            <div>
              <div className="font-display text-xl font-semibold leading-tight">
                {brandTheme.brandName}
              </div>
              <div className="text-[11px] uppercase tracking-[0.2em] text-brand-muted">
                {brandTheme.tagline || 'Private Portfolio Collection'}
              </div>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="text-xs font-medium text-brand-muted hover:text-brand-accent"
          >
            Studio Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-accent">
            Curated Digital Library
          </p>
          <h1 className="font-display text-4xl font-normal sm:text-5xl">
            Private Client Bookshelf
          </h1>
          <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
            Select any digital dossier below to launch the interactive flipbook
            experience.
          </p>
        </div>

        {loading ? (
          <div className="mt-12 text-sm text-brand-muted">
            Loading collection...
          </div>
        ) : (
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {booklets.map((booklet) => {
              const coverImg =
                booklet.mode === 'pdf_flipbook'
                  ? booklet.pdfPages?.[0]?.imageUrl
                  : booklet.spreads.find((s) => s.type === 'hero_cover')
                      ?.coverImageUrl;

              const slugPath = `/${booklet.theme.customSlug || booklet.slug}`;

              return (
                <Link
                  key={booklet.id}
                  to={slugPath}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-64 w-full overflow-hidden bg-brand-bg">
                    {coverImg ? (
                      <img
                        src={coverImg}
                        alt={booklet.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-brand-muted">
                        <BookOpen className="h-10 w-10" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <span className="absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white backdrop-blur-md">
                      {booklet.mode === 'pdf_flipbook'
                        ? 'Flipbook'
                        : 'Editorial'}
                    </span>
                    <div className="absolute bottom-4 left-5 right-5 text-white">
                      <h2 className="font-display text-2xl font-normal">
                        {booklet.title}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center justify-between px-5 py-4">
                    <span className="text-xs font-medium text-brand-muted">
                      {booklet.mode === 'pdf_flipbook'
                        ? `${booklet.pdfPages?.length ?? 0} Pages`
                        : `${booklet.spreads.length} Editorial Spreads`}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-accent">
                      <span>Open Dossier</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
