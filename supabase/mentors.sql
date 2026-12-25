-- Run after admin-panel.sql in Supabase SQL Editor to enable Admin > Mentors.
create table if not exists public.mentors (
    id uuid primary key default gen_random_uuid(),
    full_name text not null,
    role text not null,
    description text not null default '',
    expertise_one text,
    expertise_two text,
    image_path text,
    sort_order integer not null default 0,
    active boolean not null default true,
    created_at timestamptz not null default now()
);

alter table public.mentors enable row level security;
grant select on public.mentors to anon, authenticated;
grant insert, update, delete on public.mentors to authenticated;

drop policy if exists "Anyone can view active mentors" on public.mentors;
create policy "Anyone can view active mentors"
    on public.mentors for select to anon, authenticated
    using (active = true);

drop policy if exists "Admins can manage mentors" on public.mentors;
create policy "Admins can manage mentors"
    on public.mentors for all to authenticated
    using (exists (
        select 1 from public.admin_users a
        where a.user_id = (select auth.uid())
    ))
    with check (exists (
        select 1 from public.admin_users a
        where a.user_id = (select auth.uid())
    ));
