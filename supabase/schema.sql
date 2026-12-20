-- Portfolio CMS Schema (Supabase Postgres + Storage)
-- Applied to project: jay-portfolio (bqjhtxyxiitrfuparhpp, ap-south-1)
-- Creates:
--   1. public.portfolio_content  (stores the entire editable website JSON)
--   2. public.contact_messages   (stores contact form submissions for /admin Inbox)
--   3. storage.buckets entry     ('portfolio-media' public bucket for uploaded images & PDFs)

-- 1. Portfolio Content table
create table if not exists public.portfolio_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

-- Explicitly expose read-only access for public site & Edge OG/icon generators.
-- All writes are performed server-side using SUPABASE_SERVICE_ROLE_KEY (bypasses RLS).
revoke all on public.portfolio_content from anon, authenticated;
grant select on public.portfolio_content to anon, authenticated;

drop policy if exists "Public can read main portfolio content" on public.portfolio_content;
create policy "Public can read main portfolio content"
  on public.portfolio_content
  for select
  to anon, authenticated
  using (id = 'main');

-- 2. Contact Messages table (Inbox)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 200),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'unread' check (status in ('unread', 'read', 'replied')),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

-- Lock contact_messages strictly to server-side service role.
revoke all on public.contact_messages from anon, authenticated;

-- 3. Public Media Storage bucket (profile photo, project screenshots, certificates, resume PDF)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];

drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');
