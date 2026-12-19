-- TalkMora chat media storage
-- Private by default. Identity-verification documents remain in their own bucket.
-- Object path contract: <conversation_id>/<uploader_user_id>/<uuid>-<safe_filename>
-- Uploads use upsert=false; no UPDATE policy is intentionally granted.

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'chat-media',
  'chat-media',
  false,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'audio/mpeg',
    'audio/mp4',
    'audio/ogg',
    'audio/webm',
    'audio/wav',
    'video/mp4',
    'video/webm',
    'application/pdf',
    'text/plain'
  ]::text[]
)
on conflict (id) do nothing;

create policy "chat media members read"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'chat-media'
  and private.is_conversation_member((storage.foldername(name))[1]::uuid)
);

create policy "chat members upload own media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'chat-media'
  and (storage.foldername(name))[2] = (select auth.uid())::text
  and private.is_conversation_member((storage.foldername(name))[1]::uuid)
);

create policy "chat members delete own media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'chat-media'
  and (storage.foldername(name))[2] = (select auth.uid())::text
  and private.is_conversation_member((storage.foldername(name))[1]::uuid)
);
