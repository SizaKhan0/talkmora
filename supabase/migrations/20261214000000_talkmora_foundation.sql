-- TalkMora foundation: profiles, preferences, private conversations and messages.
-- Apply to a NEW TalkMora Supabase project. Never apply to unrelated projects.

create extension if not exists pgcrypto;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text not null default '',
  photo_url text,
  bio text,
  country text,
  preferred_language text not null default 'en',
  online_status text not null default 'offline'
    check (online_status in ('online', 'offline', 'away', 'busy')),
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (
    username is null or username ~ '^[a-z0-9_]{3,24}$'
  )
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  auto_translate boolean not null default false,
  translate_to text not null default 'en',
  show_original_first boolean not null default true,
  speak_translations boolean not null default false,
  read_receipts boolean not null default true,
  online_visibility boolean not null default true,
  notifications_messages boolean not null default true,
  notifications_calls boolean not null default true,
  notifications_groups boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'direct' check (kind in ('direct', 'group')),
  title text,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  joined_at timestamptz not null default now(),
  last_read_at timestamptz,
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null default '',
  original_language text,
  translated_body text,
  translated_language text,
  message_type text not null default 'text'
    check (message_type in ('text', 'voice', 'image', 'file', 'system')),
  media_path text,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz,
  constraint messages_body_or_media check (
    length(trim(body)) > 0 or media_path is not null
  )
);

create index if not exists conversation_members_user_idx
  on public.conversation_members(user_id, joined_at desc);
create index if not exists messages_conversation_created_idx
  on public.messages(conversation_id, created_at desc);
create index if not exists profiles_display_name_idx
  on public.profiles using gin (to_tsvector('simple', display_name));

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists user_settings_set_updated_at on public.user_settings;
create trigger user_settings_set_updated_at before update on public.user_settings
for each row execute function public.set_updated_at();

drop trigger if exists conversations_set_updated_at on public.conversations;
create trigger conversations_set_updated_at before update on public.conversations
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;

  insert into public.user_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- RLS helper functions avoid recursive policies on conversation_members.
create or replace function private.is_conversation_member(target_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = target_conversation_id
      and cm.user_id = (select auth.uid())
  );
$$;

create or replace function private.is_conversation_creator(target_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversations c
    where c.id = target_conversation_id
      and c.created_by = (select auth.uid())
  );
$$;

revoke all on function private.is_conversation_member(uuid) from public;
revoke all on function private.is_conversation_creator(uuid) from public;
grant execute on function private.is_conversation_member(uuid) to authenticated;
grant execute on function private.is_conversation_creator(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profiles readable by authenticated users" on public.profiles;
create policy "profiles readable by authenticated users"
  on public.profiles for select to authenticated using (true);
drop policy if exists "users insert own profile" on public.profiles;
create policy "users insert own profile"
  on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "users read own settings" on public.user_settings;
create policy "users read own settings"
  on public.user_settings for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "users insert own settings" on public.user_settings;
create policy "users insert own settings"
  on public.user_settings for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "users update own settings" on public.user_settings;
create policy "users update own settings"
  on public.user_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "members read conversations" on public.conversations;
create policy "members read conversations"
  on public.conversations for select to authenticated
  using (private.is_conversation_member(id));
drop policy if exists "users create conversations" on public.conversations;
create policy "users create conversations"
  on public.conversations for insert to authenticated
  with check ((select auth.uid()) = created_by);
drop policy if exists "conversation owners update conversations" on public.conversations;
create policy "conversation owners update conversations"
  on public.conversations for update to authenticated
  using (created_by = (select auth.uid()))
  with check (created_by = (select auth.uid()));

drop policy if exists "members read conversation membership" on public.conversation_members;
create policy "members read conversation membership"
  on public.conversation_members for select to authenticated
  using (private.is_conversation_member(conversation_id));
drop policy if exists "creator adds conversation members" on public.conversation_members;
create policy "creator adds conversation members"
  on public.conversation_members for insert to authenticated
  with check (private.is_conversation_creator(conversation_id));
drop policy if exists "users leave conversations" on public.conversation_members;
create policy "users leave conversations"
  on public.conversation_members for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "members read messages" on public.messages;
create policy "members read messages"
  on public.messages for select to authenticated
  using (private.is_conversation_member(conversation_id));
drop policy if exists "members send own messages" on public.messages;
create policy "members send own messages"
  on public.messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and private.is_conversation_member(conversation_id)
  );
drop policy if exists "senders update own messages" on public.messages;
create policy "senders update own messages"
  on public.messages for update to authenticated
  using (
    sender_id = (select auth.uid())
    and private.is_conversation_member(conversation_id)
  )
  with check (
    sender_id = (select auth.uid())
    and private.is_conversation_member(conversation_id)
  );
drop policy if exists "senders delete own messages" on public.messages;
create policy "senders delete own messages"
  on public.messages for delete to authenticated
  using (
    sender_id = (select auth.uid())
    and private.is_conversation_member(conversation_id)
  );

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.user_settings to authenticated;
grant select, insert, update on public.conversations to authenticated;
grant select, insert, delete on public.conversation_members to authenticated;
grant select, insert, update, delete on public.messages to authenticated;
