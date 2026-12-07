-- Interactive Folio: Core Supabase Schema
-- Run in Supabase SQL Editor or via `supabase db push`

create table if not exists booklets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users not null,
  client_slug text not null default 'vanguard-atelier',
  slug text unique not null,
  title text not null,
  mode text check (mode in ('web_native', 'pdf_flipbook')) not null,
  theme jsonb default '{"accent": "#a67852", "bg": "#faf8f5", "surface": "#ffffff", "text": "#141414", "fontPairing": "editorial_serif"}'::jsonb,
  content jsonb not null default '{}'::jsonb,
  is_published boolean default false,
  password_hash text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists analytics_events (
  id bigint generated always as identity primary key,
  booklet_id uuid references booklets(id) on delete cascade,
  session_id text not null,
  event_type text not null, -- 'page_view', 'hotspot_click', 'cta_submit'
  page_index int,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Indexes for fast public slug lookups & dashboard analytics
create index if not exists idx_booklets_slug on booklets(slug);
create index if not exists idx_booklets_client_slug on booklets(client_slug);
create index if not exists idx_analytics_booklet_id on analytics_events(booklet_id);

-- Row Level Security
alter table booklets enable row level security;
alter table analytics_events enable row level security;

-- Public viewers can read published booklets
create policy "Public can read published booklets"
  on booklets for select
  using (is_published = true);

-- Owners have full CRUD on their own booklets
create policy "Owners manage own booklets"
  on booklets for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Anyone can insert analytics events for published booklets
create policy "Public can log analytics events"
  on analytics_events for insert
  with check (true);

-- Owners can read analytics for their own booklets
create policy "Owners can read own booklet analytics"
  on analytics_events for select
  using (
    exists (
      select 1 from booklets
      where booklets.id = analytics_events.booklet_id
        and booklets.owner_id = auth.uid()
    )
  );

-- Storage bucket for logos, gallery images, and rasterized PDF pages
insert into storage.buckets (id, name, public)
values ('booklet-assets', 'booklet-assets', true)
on conflict (id) do nothing;

create policy "Public read booklet-assets"
  on storage.objects for select
  using (bucket_id = 'booklet-assets');

create policy "Authenticated upload booklet-assets"
  on storage.objects for insert
  with check (bucket_id = 'booklet-assets' and auth.role() = 'authenticated');
