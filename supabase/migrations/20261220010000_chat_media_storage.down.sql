-- Rollback for 20261220010000_chat_media_storage.
-- Drops the three storage policies and removes the bucket ONLY when it holds
-- no objects — user media is never deleted by this rollback.
drop policy if exists "chat media members read" on storage.objects;
drop policy if exists "chat members upload own media" on storage.objects;
drop policy if exists "chat members delete own media" on storage.objects;

delete from storage.buckets
where id = 'chat-media'
  and not exists (
    select 1 from storage.objects o where o.bucket_id = 'chat-media'
  );
