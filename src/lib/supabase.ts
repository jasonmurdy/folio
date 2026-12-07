import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { BookletSchema, type Booklet } from '../types/booklet';
import { MOCK_BOOKLET } from '../data/mockBooklet';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-ref')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

const LOCAL_BOOKLETS_KEY = 'interactive_folio_booklets_v1';

const SECOND_DEMO_BOOKLET: Booklet = BookletSchema.parse({
  ...MOCK_BOOKLET,
  id: '00000000-0000-4000-8000-000000000002',
  slug: 'the-belvedere-penthouse',
  title: 'The Belvedere Penthouse — Tribeca',
  updatedAt: '2026-12-05T15:30:00Z',
  theme: {
    ...MOCK_BOOKLET.theme,
    accent: '#c8a464',
    bg: '#111111',
    surface: '#1a1917',
    text: '#f5f2ed',
    muted: '#9e978e',
    border: '#2d2a26',
    fontPairing: 'modern_luxury',
    customSlug: 'the-belvedere-penthouse',
  },
  spreads: MOCK_BOOKLET.spreads.map((s) =>
    s.type === 'hero_cover'
      ? {
          ...s,
          eyebrow: 'Issue No. 15 · Sky Residence',
          title: 'The Belvedere',
          location: 'Tribeca, New York · Full-Floor Penthouse',
          priceOrTag: '$34,900,000',
          coverImageUrl:
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85',
        }
      : s
  ),
});

function readLocalBooklets(): Booklet[] {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKLETS_KEY);
    if (!raw) {
      const seed = [MOCK_BOOKLET, SECOND_DEMO_BOOKLET];
      localStorage.setItem(LOCAL_BOOKLETS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as unknown[];
    return parsed
      .map((item) => BookletSchema.safeParse(item))
      .filter((r) => r.success)
      .map((r) => r.data);
  } catch {
    return [MOCK_BOOKLET, SECOND_DEMO_BOOKLET];
  }
}

function writeLocalBooklets(booklets: Booklet[]): void {
  try {
    localStorage.setItem(LOCAL_BOOKLETS_KEY, JSON.stringify(booklets));
  } catch {
    // Ignore quota errors on large embedded data URLs in local demo mode
  }
}

export function deriveClientSlug(brandName: string): string {
  return (
    brandName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'atelier-estates'
  );
}

export async function listBooklets(): Promise<Booklet[]> {
  if (!supabase) {
    return readLocalBooklets();
  }

  const { data, error } = await supabase
    .from('booklets')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error || !data) {
    console.warn('[supabase] listBooklets fallback:', error?.message);
    return readLocalBooklets();
  }

  return data.map((row) =>
    BookletSchema.parse({
      id: row.id,
      slug: row.slug,
      title: row.title,
      mode: row.mode,
      theme: row.theme,
      spreads: row.content?.spreads ?? [],
      pdfPages: row.content?.pdfPages,
      isPublished: row.is_published,
      updatedAt: row.updated_at,
    })
  );
}

export async function getBookletBySlug(slug: string): Promise<Booklet | null> {
  if (!supabase) {
    const all = readLocalBooklets();
    return (
      all.find((b) => b.slug === slug || b.theme.customSlug === slug) ?? null
    );
  }

  const { data, error } = await supabase
    .from('booklets')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return BookletSchema.parse({
    id: data.id,
    slug: data.slug,
    title: data.title,
    mode: data.mode,
    theme: data.theme,
    spreads: data.content?.spreads ?? [],
    pdfPages: data.content?.pdfPages,
    isPublished: data.is_published,
    updatedAt: data.updated_at,
  });
}

export async function getBookletById(id: string): Promise<Booklet | null> {
  if (!supabase) {
    const all = readLocalBooklets();
    return all.find((b) => b.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from('booklets')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return BookletSchema.parse({
    id: data.id,
    slug: data.slug,
    title: data.title,
    mode: data.mode,
    theme: data.theme,
    spreads: data.content?.spreads ?? [],
    pdfPages: data.content?.pdfPages,
    isPublished: data.is_published,
    updatedAt: data.updated_at,
  });
}

export async function saveBooklet(booklet: Booklet): Promise<Booklet> {
  const validated = BookletSchema.parse({
    ...booklet,
    slug: booklet.theme.customSlug || booklet.slug,
    updatedAt: new Date().toISOString(),
  });

  if (!supabase) {
    const all = readLocalBooklets();
    const idx = all.findIndex((b) => b.id === validated.id);
    const next =
      idx >= 0
        ? all.map((b) => (b.id === validated.id ? validated : b))
        : [validated, ...all];
    writeLocalBooklets(next);
    return validated;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('You must be signed in to save booklets.');
  }

  const { error } = await supabase.from('booklets').upsert({
    id: validated.id,
    owner_id: user.id,
    client_slug: deriveClientSlug(validated.theme.brandName),
    slug: validated.slug,
    title: validated.title,
    mode: validated.mode,
    theme: validated.theme,
    content: {
      spreads: validated.spreads,
      pdfPages: validated.pdfPages ?? [],
    },
    is_published: validated.isPublished,
    updated_at: validated.updatedAt,
  });

  if (error) {
    throw error;
  }

  return validated;
}

export async function uploadAssetToStorage(
  blobOrDataUrl: Blob | string,
  fileName: string,
  folder = 'uploads'
): Promise<string> {
  if (!supabase) {
    if (typeof blobOrDataUrl === 'string') return blobOrDataUrl;
    return URL.createObjectURL(blobOrDataUrl);
  }

  let blob: Blob;
  if (typeof blobOrDataUrl === 'string') {
    const res = await fetch(blobOrDataUrl);
    blob = await res.blob();
  } else {
    blob = blobOrDataUrl;
  }

  const safePath = `${folder}/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const { error } = await supabase.storage
    .from('booklet-assets')
    .upload(safePath, blob, { upsert: true });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage
    .from('booklet-assets')
    .getPublicUrl(safePath);
  return data.publicUrl;
}
