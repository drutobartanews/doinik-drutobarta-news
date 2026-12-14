-- Supabase SQL Editor-এ একবার রান করুন। ভিডিও ফাইল স্টোর হয় না; শুধু YouTube/Facebook লিংক রাখা হয়।
create table if not exists public.videos (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 category text not null,
 platform text not null check (platform in ('youtube','facebook')),
 video_url text not null,
 description text not null default '',
 thumbnail_url text,
 status text not null default 'published' check (status in ('draft','published')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.videos enable row level security;
drop policy if exists "Public can read published videos" on public.videos;
create policy "Public can read published videos" on public.videos for select using (status = 'published' or auth.role() = 'authenticated');
drop policy if exists "Authenticated users can insert videos" on public.videos;
create policy "Authenticated users can insert videos" on public.videos for insert to authenticated with check (true);
drop policy if exists "Authenticated users can update videos" on public.videos;
create policy "Authenticated users can update videos" on public.videos for update to authenticated using (true) with check (true);
drop policy if exists "Authenticated users can delete videos" on public.videos;
create policy "Authenticated users can delete videos" on public.videos for delete to authenticated using (true);
grant select on table public.videos to anon, authenticated;
grant insert, update, delete on table public.videos to authenticated;
create index if not exists videos_created_at_idx on public.videos (created_at desc);
create index if not exists videos_status_idx on public.videos (status);
