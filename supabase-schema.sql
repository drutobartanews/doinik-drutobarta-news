-- Supabase SQL Editor-এ সম্পূর্ণ স্ক্রিপ্টটি রান করুন।
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  excerpt text default '',
  content text not null,
  image_url text,
  author text default 'দ্রুতবার্তা নিউজ ডেস্ক',
  status text not null default 'published' check (status in ('draft','published')),
  is_breaking boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.news enable row level security;

-- সবার জন্য কেবল প্রকাশিত সংবাদ পড়ার অনুমতি
drop policy if exists "Public can read published news" on public.news;
create policy "Public can read published news"
on public.news for select
using (status = 'published' or auth.role() = 'authenticated');

-- লগইন করা অ্যাডমিন সংবাদ যোগ, সম্পাদনা ও মুছতে পারবে।
-- বাস্তবে Admin account শুধু বিশ্বস্ত ব্যক্তিদেরই তৈরি করবেন।
drop policy if exists "Authenticated users can insert news" on public.news;
create policy "Authenticated users can insert news"
on public.news for insert to authenticated
with check (true);

drop policy if exists "Authenticated users can update news" on public.news;
create policy "Authenticated users can update news"
on public.news for update to authenticated
using (true) with check (true);

drop policy if exists "Authenticated users can delete news" on public.news;
create policy "Authenticated users can delete news"
on public.news for delete to authenticated
using (true);

create index if not exists news_created_at_idx on public.news (created_at desc);
create index if not exists news_status_idx on public.news (status);
