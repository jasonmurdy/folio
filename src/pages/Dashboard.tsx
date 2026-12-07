import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Copy,
  Check,
  BarChart3,
  ExternalLink,
  Pencil,
  BookOpen,
  LogOut,
  X,
  Library,
  Eye,
  MousePointerClick,
  MailCheck,
  Users,
} from 'lucide-react';
import type { Booklet } from '../types/booklet';
import {
  listBooklets,
  saveBooklet,
  deriveClientSlug,
  isSupabaseConfigured,
} from '../lib/supabase';
import {
  getBookletAnalytics,
  type BookletAnalyticsSummary,
} from '../lib/analytics';
import { MOCK_BOOKLET } from '../data/mockBooklet';

interface DashboardProps {
  userEmail: string;
  onSignOut: () => Promise<void>;
}

export function Dashboard({ userEmail, onSignOut }: DashboardProps) {
  const navigate = useNavigate();
  const [booklets, setBooklets] = useState<Booklet[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statsBooklet, setStatsBooklet] = useState<Booklet | null>(null);
  const [statsData, setStatsData] = useState<BookletAnalyticsSummary | null>(
    null
  );

  useEffect(() => {
    void listBooklets().then((items) => {
      setBooklets(items);
      setLoading(false);
    });
  }, []);

  const handleCopy = async (id: string, path: string) => {
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleTogglePublish = async (booklet: Booklet) => {
    const updated = await saveBooklet({
      ...booklet,
      isPublished: !booklet.isPublished,
    });
    setBooklets((prev) =>
      prev.map((b) => (b.id === updated.id ? updated : b))
    );
  };

  const handleCreateNew = async () => {
    const num = booklets.length + 1;
    const newSlug = `private-folio-${num}-${Date.now().toString().slice(-4)}`;
    const newBooklet: Booklet = {
      ...MOCK_BOOKLET,
      id: crypto.randomUUID(),
      slug: newSlug,
      title: `Untitled Luxury Residence #${num}`,
      isPublished: false,
      theme: {
        ...MOCK_BOOKLET.theme,
        customSlug: newSlug,
      },
      updatedAt: new Date().toISOString(),
    };
    const saved = await saveBooklet(newBooklet);
    setBooklets((prev) => [saved, ...prev]);
    navigate(`/studio/${saved.id}`);
  };

  const openStatsModal = async (booklet: Booklet) => {
    setStatsBooklet(booklet);
    setStatsData(null);
    const summary = await getBookletAnalytics(booklet.id);
    setStatsData(summary);
  };

  const primaryClientSlug = booklets[0]
    ? deriveClientSlug(booklets[0].theme.brandName)
    : 'vanguard-atelier-estates';

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 border-b border-brand-border bg-brand-surface/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-accent font-display text-sm font-semibold text-white">
              IF
            </div>
            <div>
              <h1 className="font-display text-xl font-semibold leading-none">
                Interactive Folio Studio
              </h1>
              <p className="mt-1 text-[11px] text-brand-muted">
                {isSupabaseConfigured ? 'Supabase Cloud' : 'Local Studio Mode'} ·{' '}
                {userEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to={`/shelf/${primaryClientSlug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-bg px-3.5 py-2 text-xs font-semibold text-brand-text transition hover:border-brand-accent"
            >
              <Library className="h-3.5 w-3.5 text-brand-accent" />
              <span className="hidden sm:inline">Virtual Bookshelf</span>
            </Link>

            <button
              type="button"
              onClick={handleCreateNew}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:brightness-110"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Booklet</span>
            </button>

            <button
              type="button"
              onClick={() => void onSignOut()}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border text-brand-muted hover:border-brand-accent hover:text-brand-text"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Virtual Bookshelf Banner */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-accent">
              Client Virtual Bookshelf
            </p>
            <h2 className="font-display text-2xl font-medium">
              Share all published client booklets under one white-labeled link
            </h2>
            <p className="text-xs text-brand-muted">
              Route: <code className="font-mono">/shelf/{primaryClientSlug}</code>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void handleCopy('shelf-link', `/shelf/${primaryClientSlug}`)
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-bg px-4 py-2 text-xs font-semibold text-brand-text transition hover:border-brand-accent"
            >
              {copiedId === 'shelf-link' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied Bookshelf URL</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-brand-accent" />
                  <span>Copy Shelf Link</span>
                </>
              )}
            </button>
            <Link
              to={`/shelf/${primaryClientSlug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110"
            >
              <span>Open Shelf</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Client Booklets Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-medium">
              Client Projects ({booklets.length})
            </h2>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-brand-border bg-brand-surface p-12 text-center text-sm text-brand-muted">
              Loading client booklets...
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {booklets.map((booklet) => {
                const coverImg =
                  booklet.mode === 'pdf_flipbook'
                    ? booklet.pdfPages?.[0]?.imageUrl
                    : booklet.spreads.find((s) => s.type === 'hero_cover')
                        ?.coverImageUrl;

                const slugPath = `/${booklet.theme.customSlug || booklet.slug}`;

                return (
                  <article
                    key={booklet.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-sm transition hover:shadow-md"
                  >
                    {/* Preview Cover */}
                    <div className="relative h-44 w-full overflow-hidden bg-brand-bg">
                      {coverImg ? (
                        <img
                          src={coverImg}
                          alt={booklet.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-brand-muted">
                          <BookOpen className="h-8 w-8" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                      <div className="absolute left-3 top-3 flex items-center gap-2">
                        <span className="rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                          {booklet.mode === 'pdf_flipbook'
                            ? 'PDF Flipbook'
                            : 'Web-Native'}
                        </span>
                        <span
                          className="h-4 w-4 rounded-full border border-white/70 shadow-sm"
                          style={{ backgroundColor: booklet.theme.accent }}
                          title={`Brand Accent: ${booklet.theme.accent}`}
                        />
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <div className="text-[10px] uppercase tracking-[0.18em] text-white/80">
                          {booklet.theme.brandName}
                        </div>
                        <h3 className="truncate font-display text-xl font-medium">
                          {booklet.title}
                        </h3>
                      </div>
                    </div>

                    {/* Metadata & Actions */}
                    <div className="flex flex-1 flex-col justify-between p-4 space-y-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate font-mono text-[11px] text-brand-muted">
                          {slugPath}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleTogglePublish(booklet)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                            booklet.isPublished
                              ? 'bg-emerald-500/15 text-emerald-700'
                              : 'bg-neutral-500/15 text-neutral-600'
                          }`}
                        >
                          {booklet.isPublished ? 'Published' : 'Draft'}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 border-t border-brand-border pt-3">
                        <Link
                          to={`/studio/${booklet.id}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-accent px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Studio</span>
                        </Link>

                        <Link
                          to={slugPath}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-xs font-medium text-brand-text transition hover:border-brand-accent"
                          title="Open public viewer"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => void handleCopy(booklet.id, slugPath)}
                          aria-label="Copy public link"
                          title="Copy public link"
                          className="inline-flex items-center justify-center rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-xs text-brand-text transition hover:border-brand-accent"
                        >
                          {copiedId === booklet.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => void openStatsModal(booklet)}
                          aria-label="View engagement stats"
                          title="Engagement stats"
                          className="inline-flex items-center justify-center rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-xs text-brand-text transition hover:border-brand-accent"
                        >
                          <BarChart3 className="h-3.5 w-3.5 text-brand-accent" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Engagement Stats Modal */}
      <AnimatePresence>
        {statsBooklet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setStatsBooklet(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-brand-border bg-brand-surface text-brand-text shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-brand-border px-6 py-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-accent">
                    Engagement Analytics
                  </p>
                  <h3 className="font-display text-2xl font-medium">
                    {statsBooklet.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setStatsBooklet(null)}
                  aria-label="Close stats modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-border text-brand-muted hover:text-brand-text"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {statsData ? (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-brand-border bg-brand-bg p-4">
                        <div className="flex items-center gap-2 text-xs text-brand-muted">
                          <Eye className="h-3.5 w-3.5 text-brand-accent" />
                          <span>Total Spread Views</span>
                        </div>
                        <div className="mt-1.5 font-display text-3xl font-semibold">
                          {statsData.totalViews}
                        </div>
                      </div>
                      <div className="rounded-xl border border-brand-border bg-brand-bg p-4">
                        <div className="flex items-center gap-2 text-xs text-brand-muted">
                          <Users className="h-3.5 w-3.5 text-brand-accent" />
                          <span>Unique Readers</span>
                        </div>
                        <div className="mt-1.5 font-display text-3xl font-semibold">
                          {statsData.uniqueSessions}
                        </div>
                      </div>
                      <div className="rounded-xl border border-brand-border bg-brand-bg p-4">
                        <div className="flex items-center gap-2 text-xs text-brand-muted">
                          <MousePointerClick className="h-3.5 w-3.5 text-brand-accent" />
                          <span>Hotspot Clicks</span>
                        </div>
                        <div className="mt-1.5 font-display text-3xl font-semibold">
                          {statsData.hotspotClicks}
                        </div>
                      </div>
                      <div className="rounded-xl border border-brand-border bg-brand-bg p-4">
                        <div className="flex items-center gap-2 text-xs text-brand-muted">
                          <MailCheck className="h-3.5 w-3.5 text-brand-accent" />
                          <span>Viewing Inquiries</span>
                        </div>
                        <div className="mt-1.5 font-display text-3xl font-semibold">
                          {statsData.ctaSubmissions}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                        Top Performing Spreads
                      </h4>
                      {statsData.topSpreads.map((item) => {
                        const pct = Math.max(
                          8,
                          Math.round(
                            (item.views / Math.max(1, statsData.totalViews)) * 100
                          )
                        );
                        return (
                          <div key={item.pageIndex} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span>Spread / Page {item.pageIndex + 1}</span>
                              <span className="font-mono text-brand-muted">
                                {item.views} views
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-brand-bg">
                              <div
                                className="h-full rounded-full bg-brand-accent"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <p className="py-8 text-center text-sm text-brand-muted">
                    Loading analytics...
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
