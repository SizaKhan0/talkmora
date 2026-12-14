-- Private identity document uploads. Documents are never stored in a public bucket.
create table if not exists public.identity_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document_type text not null check (document_type in ('nid','driving_license','passport')),
  front_path text not null,
  back_path text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewer_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint identity_front_path_owner check (front_path like user_id::text || '/%'),
  constraint identity_back_path_owner check (back_path is null or back_path like user_id::text || '/%')
);
create index if not exists identity_verifications_user_created_idx on public.identity_verifications(user_id, created_at desc);
alter table public.identity_verifications enable row level security;
revoke all on public.identity_verifications from anon, public;
grant select, insert, update, delete on public.identity_verifications to authenticated;
drop policy if exists "users read own identity submissions" on public.identity_verifications;
create policy "users read own identity submissions" on public.identity_verifications for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "reviewers read identity submissions" on public.identity_verifications;
create policy "reviewers read identity submissions" on public.identity_verifications for select to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('reviewer','admin'));
drop policy if exists "users submit own identity documents" on public.identity_verifications;
create policy "users submit own identity documents" on public.identity_verifications for insert to authenticated with check ((select auth.uid()) = user_id and status = 'pending' and reviewer_note is null and reviewed_at is null);
drop policy if exists "users delete own pending identity submissions" on public.identity_verifications;
create policy "users delete own pending identity submissions" on public.identity_verifications for delete to authenticated using ((select auth.uid()) = user_id and status = 'pending');
drop policy if exists "reviewers update identity submissions" on public.identity_verifications;
create policy "reviewers update identity submissions" on public.identity_verifications for update to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('reviewer','admin')) with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('reviewer','admin'));
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('identity-documents','identity-documents',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false, file_size_limit=5242880, allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "users upload own identity documents" on storage.objects;
create policy "users upload own identity documents" on storage.objects for insert to authenticated with check (bucket_id='identity-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "users read own identity documents" on storage.objects;
create policy "users read own identity documents" on storage.objects for select to authenticated using (bucket_id='identity-documents' and ((storage.foldername(name))[1]=(select auth.uid())::text or (auth.jwt() -> 'app_metadata' ->> 'role') in ('reviewer','admin')));
drop policy if exists "users delete own identity documents" on storage.objects;
create policy "users delete own identity documents" on storage.objects for delete to authenticated using (bucket_id='identity-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);
