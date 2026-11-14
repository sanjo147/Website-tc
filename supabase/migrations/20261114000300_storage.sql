-- =====================================================================
-- Trikor Ventures – storage
-- One public-read bucket for resort photographs and videos.
-- Path convention:  <RESORT_CODE>/<cover|rooms|facilities|activities|videos>/<file>
--   e.g.  TR001/rooms/2f9c….jpg
-- Only admins may upload, replace or delete. Anyone may view (public bucket).
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resort-media',
  'resort-media',
  true,
  52428800, -- 50 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins list resort media"
  on storage.objects for select to authenticated
  using (bucket_id = 'resort-media' and (select public.is_admin()));

create policy "Admins upload resort media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'resort-media'
    and (select public.is_admin())
    and name ~ '^TR[0-9]{3,}/(cover|rooms|facilities|activities|videos)/[A-Za-z0-9._-]+$'
  );

create policy "Admins update resort media"
  on storage.objects for update to authenticated
  using (bucket_id = 'resort-media' and (select public.is_admin()))
  with check (bucket_id = 'resort-media' and (select public.is_admin()));

create policy "Admins delete resort media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'resort-media' and (select public.is_admin()));
