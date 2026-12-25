-- Run after admin-panel.sql to allow admins to upload public course images.
insert into storage.buckets (id, name, public)
values ('course-images', 'course-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Admins can upload course images" on storage.objects;
create policy "Admins can upload course images"
    on storage.objects for insert to authenticated
    with check (bucket_id = 'course-images' and exists (
        select 1 from public.admin_users a
        where a.user_id = (select auth.uid())
    ));

drop policy if exists "Admins can update course images" on storage.objects;
create policy "Admins can update course images"
    on storage.objects for update to authenticated
    using (bucket_id = 'course-images' and exists (
        select 1 from public.admin_users a
        where a.user_id = (select auth.uid())
    ))
    with check (bucket_id = 'course-images' and exists (
        select 1 from public.admin_users a
        where a.user_id = (select auth.uid())
    ));

drop policy if exists "Admins can delete course images" on storage.objects;
create policy "Admins can delete course images"
    on storage.objects for delete to authenticated
    using (bucket_id = 'course-images' and exists (
        select 1 from public.admin_users a
        where a.user_id = (select auth.uid())
    ));
