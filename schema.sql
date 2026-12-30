-- Run this in Supabase Dashboard > SQL Editor.
create table if not exists public.scripts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  category text not null default 'Other',
  code text not null,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.scripts enable row level security;

drop policy if exists "Anyone can read published scripts" on public.scripts;
create policy "Anyone can read published scripts"
on public.scripts for select
using (published = true);

drop policy if exists "Owner can read all scripts" on public.scripts;
create policy "Owner can read all scripts"
on public.scripts for select to authenticated
using ((auth.jwt() ->> 'email') = 'naniscripts1M@gmail.com');

drop policy if exists "Owner can insert scripts" on public.scripts;
create policy "Owner can insert scripts"
on public.scripts for insert to authenticated
with check ((auth.jwt() ->> 'email') = 'naniscripts1M@gmail.com');

drop policy if exists "Owner can update scripts" on public.scripts;
create policy "Owner can update scripts"
on public.scripts for update to authenticated
using ((auth.jwt() ->> 'email') = 'naniscripts1M@gmail.com')
with check ((auth.jwt() ->> 'email') = 'naniscripts1M@gmail.com');

drop policy if exists "Owner can delete scripts" on public.scripts;
create policy "Owner can delete scripts"
on public.scripts for delete to authenticated
using ((auth.jwt() ->> 'email') = 'naniscripts1M@gmail.com');

-- IMPORTANT:
-- In Supabase Authentication settings, turn OFF public sign-ups.
-- Create the owner user yourself using the exact owner email.
-- Never put the service_role key in website files.
