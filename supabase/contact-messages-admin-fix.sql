-- Repair admin access if the base schema was rerun after admin-panel.sql.
-- Row-level security still restricts message access to authorized admins.
grant select, update (status) on table public.contact_messages to authenticated;

drop policy if exists "Admins can manage contact messages" on public.contact_messages;
create policy "Admins can manage contact messages"
    on public.contact_messages for all to authenticated
    using (exists (
        select 1 from public.admin_users a
        where a.user_id = (select auth.uid())
    ))
    with check (exists (
        select 1 from public.admin_users a
        where a.user_id = (select auth.uid())
    ));
