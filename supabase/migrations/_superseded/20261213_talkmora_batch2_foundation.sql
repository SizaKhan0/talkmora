-- ============================================================
-- ⚠️  SUPERSEDED — DO NOT RUN AGAINST THE LIVE DATABASE ⚠️
-- This file targeted the earlier throwaway project
-- `fxozxupulpvlxrphprzf`, NOT the live project `rnylwhiuemuwimljgeoi`.
-- The live project already contains this schema via its own
-- migration history. Kept for reference only.
-- See supabase/migrations/README.md.
-- ============================================================

-- ============================================================
-- TalkMora — Batch 2: Auth, Profiles & Database Foundation
-- Migration: 20261213_talkmora_batch2_foundation
-- Target:  Supabase (PostgreSQL 17)
-- Style:   Additive & reversible — CREATE IF NOT EXISTS only.
--          No existing rows are modified or deleted.
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 0. Extensions
-- ────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ────────────────────────────────────────────────────────────
-- 1. profiles — public identity of a signed-in user
--    Private account data (e.g. email) lives in auth.users only.
-- ────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id                 uuid primary key references auth.users (id) on delete cascade,
  username           text unique check (username ~ '^[a-z0-9_]{3,30}$'),
  display_name       text not null default '',
  photo_url          text,
  bio                text check (bio is null or char_length(bio) <= 500),
  country            text,
  preferred_language text not null default 'en',
  -- future-ready online presence
  online_status      text not null default 'offline'
                     check (online_status in ('online', 'away', 'busy', 'offline')),
  last_seen_at       timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

comment on table public.profiles is
  'Public profile for each auth user. Email and other secrets stay in auth.users.';

-- ────────────────────────────────────────────────────────────
-- 2. user_settings — per-user preferences (auto-translation ready)
-- ────────────────────────────────────────────────────────────
create table if not exists public.user_settings (
  user_id                  uuid primary key references auth.users (id) on delete cascade,
  auto_translate           boolean not null default false,
  translate_to             text not null default 'en',
  show_original_first      boolean not null default false,
  speak_translations       boolean not null default false,
  read_receipts            boolean not null default true,
  online_visibility        boolean not null default true,
  notifications_messages   boolean not null default true,
  notifications_calls      boolean not null default true,
  notifications_groups     boolean not null default true,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

comment on table public.user_settings is
  'Per-user preferences incl. automatic translation preferences.';

-- ────────────────────────────────────────────────────────────
-- 3. conversations — direct or group threads
-- ────────────────────────────────────────────────────────────
create table if not exists public.conversations (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null default 'direct' check (kind in ('direct', 'group')),
  title       text,
  avatar_url  text,
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- group conversations require a title
  constraint group_title_required check (kind = 'direct' or title is not null)
);

-- ────────────────────────────────────────────────────────────
-- 4. conversation_members — authorization source for threads
-- ────────────────────────────────────────────────────────────
create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  role            text not null default 'member'
                  check (role in ('owner', 'admin', 'member')),
  joined_at       timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

-- ────────────────────────────────────────────────────────────
-- 5. messages — extensible message store
--    (voice/attachments/translations/calls-ready columns)
-- ────────────────────────────────────────────────────────────
create table if not exists public.messages (
  id                uuid primary key default gen_random_uuid(),
  conversation_id   uuid not null references public.conversations (id) on delete cascade,
  sender_id         uuid not null references auth.users (id) on delete cascade,
  -- extensible payload type: text | voice | image | file | system
  kind              text not null default 'text'
                    check (kind in ('text', 'voice', 'image', 'file', 'system')),
  body              text,
  -- future: original & translated message views
  translated_body   text,
  translation_lang  text,
  translation_provider text,
  -- future: attachments & voice messages
  attachment_url    text,
  attachment_type   text,
  voice_duration_ms integer check (voice_duration_ms is null or voice_duration_ms >= 0),
  reply_to          uuid references public.messages (id) on delete set null,
  created_at        timestamptz not null default now(),
  edited_at         timestamptz,
  deleted_at        timestamptz,
  constraint body_or_attachment check (
    body is not null or attachment_url is not null or kind = 'system'
  )
);

comment on table public.messages is
  'Messages per conversation. kind/body/attachment_*/translated_* columns keep the schema extensible for voice, attachments and translation.';

-- ────────────────────────────────────────────────────────────
-- 6. contacts — owner-managed address book
-- ────────────────────────────────────────────────────────────
create table if not exists public.contacts (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references auth.users (id) on delete cascade,
  contact_id uuid not null references auth.users (id) on delete cascade,
  alias      text,
  favorite   boolean not null default false,
  created_at timestamptz not null default now(),
  unique (owner_id, contact_id),
  constraint no_self_contact check (owner_id <> contact_id)
);

-- ────────────────────────────────────────────────────────────
-- 7. groups — extra metadata for conversations of kind 'group'
-- ────────────────────────────────────────────────────────────
create table if not exists public.groups (
  conversation_id uuid primary key references public.conversations (id) on delete cascade,
  description     text,
  invite_code     text unique,
  created_at      timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────
-- 8. calls — future-ready call log (structure only this batch)
-- ────────────────────────────────────────────────────────────
create table if not exists public.calls (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations (id) on delete set null,
  caller_id       uuid not null references auth.users (id) on delete cascade,
  kind            text not null default 'audio' check (kind in ('audio', 'video')),
  status          text not null default 'missed'
                  check (status in ('ringing', 'completed', 'missed', 'declined')),
  started_at      timestamptz not null default now(),
  ended_at        timestamptz,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0)
);

comment on table public.calls is
  'Call log foundation for future audio/video calling (LiveKit batch).';

-- ────────────────────────────────────────────────────────────
-- 9. Indexes
-- ────────────────────────────────────────────────────────────
create index if not exists idx_messages_conversation_created
  on public.messages (conversation_id, created_at desc);
create index if not exists idx_messages_sender
  on public.messages (sender_id);
create index if not exists idx_conversation_members_user
  on public.conversation_members (user_id);
create index if not exists idx_contacts_owner
  on public.contacts (owner_id);
create index if not exists idx_contacts_contact
  on public.contacts (contact_id);
create index if not exists idx_calls_conversation
  on public.calls (conversation_id, started_at desc);
create index if not exists idx_profiles_display_name
  on public.profiles (display_name);

-- ────────────────────────────────────────────────────────────
-- 10. updated_at trigger helper
-- ────────────────────────────────────────────────────────────
create or replace function public.talkmora_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists talkmora_touch_profiles on public.profiles;
create trigger talkmora_touch_profiles
  before update on public.profiles
  for each row execute function public.talkmora_touch_updated_at();

drop trigger if exists talkmora_touch_user_settings on public.user_settings;
create trigger talkmora_touch_user_settings
  before update on public.user_settings
  for each row execute function public.talkmora_touch_updated_at();

drop trigger if exists talkmora_touch_conversations on public.conversations;
create trigger talkmora_touch_conversations
  before update on public.conversations
  for each row execute function public.talkmora_touch_updated_at();

-- ────────────────────────────────────────────────────────────
-- 11. New-user bootstrap: profile + settings on signup
-- ────────────────────────────────────────────────────────────
create or replace function public.talkmora_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    insert into public.profiles (id, display_name, username)
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
      lower(regexp_replace(split_part(new.email, '@', 1), '[^a-z0-9_]', '_', 'g'))
    )
    on conflict (id) do nothing;
  exception when unique_violation then
    -- username taken: fall back to a unique suffixed variant
    insert into public.profiles (id, display_name, username)
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
      left(lower(regexp_replace(split_part(new.email, '@', 1), '[^a-z0-9_]', '_', 'g')), 24)
        || '_' || substr(replace(new.id::text, '-', ''), 1, 6)
    )
    on conflict (id) do nothing;
  end;

  insert into public.user_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists talkmora_on_auth_user_created on auth.users;
create trigger talkmora_on_auth_user_created
  after insert on auth.users
  for each row execute function public.talkmora_handle_new_user();

-- ────────────────────────────────────────────────────────────
-- 12. Membership helper (avoids RLS recursion in policies)
-- ────────────────────────────────────────────────────────────
create or replace function public.talkmora_is_conversation_member(conv uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = conv and user_id = auth.uid()
  );
$$;

-- ────────────────────────────────────────────────────────────
-- 13. Row Level Security
-- ────────────────────────────────────────────────────────────
alter table public.profiles             enable row level security;
alter table public.user_settings        enable row level security;
alter table public.conversations        enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages             enable row level security;
alter table public.contacts             enable row level security;
alter table public.groups               enable row level security;
alter table public.calls                enable row level security;

-- profiles: readable by signed-in users; only the owner may write.
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles for delete
  to authenticated
  using (id = auth.uid());

-- user_settings: strictly private to the owner.
drop policy if exists "user_settings_select_own" on public.user_settings;
create policy "user_settings_select_own"
  on public.user_settings for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "user_settings_insert_own" on public.user_settings;
create policy "user_settings_insert_own"
  on public.user_settings for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "user_settings_update_own" on public.user_settings;
create policy "user_settings_update_own"
  on public.user_settings for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "user_settings_delete_own" on public.user_settings;
create policy "user_settings_delete_own"
  on public.user_settings for delete
  to authenticated
  using (user_id = auth.uid());

-- conversations: members only.
drop policy if exists "conversations_select_members" on public.conversations;
create policy "conversations_select_members"
  on public.conversations for select
  to authenticated
  using (public.talkmora_is_conversation_member(id));

drop policy if exists "conversations_insert_authenticated" on public.conversations;
create policy "conversations_insert_authenticated"
  on public.conversations for insert
  to authenticated
  with check (created_by = auth.uid());

drop policy if exists "conversations_update_owner_role" on public.conversations;
create policy "conversations_update_owner_role"
  on public.conversations for update
  to authenticated
  using (exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = id
      and cm.user_id = auth.uid()
      and cm.role in ('owner', 'admin')
  ));

drop policy if exists "conversations_delete_creator" on public.conversations;
create policy "conversations_delete_creator"
  on public.conversations for delete
  to authenticated
  using (created_by = auth.uid());

-- conversation_members: visible to fellow members; users manage
-- their own membership; owners/admins manage their conversations.
drop policy if exists "members_select_visible" on public.conversation_members;
create policy "members_select_visible"
  on public.conversation_members for select
  to authenticated
  using (
    user_id = auth.uid()
    or public.talkmora_is_conversation_member(conversation_id)
  );

drop policy if exists "members_insert_rules" on public.conversation_members;
create policy "members_insert_rules"
  on public.conversation_members for insert
  to authenticated
  with check (
    -- users may join/add themselves, or the conversation creator may add members
    user_id = auth.uid()
    or exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.created_by = auth.uid()
    )
  );

drop policy if exists "members_delete_rules" on public.conversation_members;
create policy "members_delete_rules"
  on public.conversation_members for delete
  to authenticated
  using (
    -- members may leave; creators may remove others
    user_id = auth.uid()
    or exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.created_by = auth.uid()
    )
  );

-- messages: members read; senders write their own.
drop policy if exists "messages_select_members" on public.messages;
create policy "messages_select_members"
  on public.messages for select
  to authenticated
  using (public.talkmora_is_conversation_member(conversation_id));

drop policy if exists "messages_insert_member_sender" on public.messages;
create policy "messages_insert_member_sender"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = auth.uid()
    and public.talkmora_is_conversation_member(conversation_id)
  );

drop policy if exists "messages_update_own" on public.messages;
create policy "messages_update_own"
  on public.messages for update
  to authenticated
  using (sender_id = auth.uid())
  with check (sender_id = auth.uid());

drop policy if exists "messages_delete_own" on public.messages;
create policy "messages_delete_own"
  on public.messages for delete
  to authenticated
  using (sender_id = auth.uid());

-- contacts: strictly private address book.
drop policy if exists "contacts_select_own" on public.contacts;
create policy "contacts_select_own"
  on public.contacts for select
  to authenticated
  using (owner_id = auth.uid());

drop policy if exists "contacts_insert_own" on public.contacts;
create policy "contacts_insert_own"
  on public.contacts for insert
  to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "contacts_delete_own" on public.contacts;
create policy "contacts_delete_own"
  on public.contacts for delete
  to authenticated
  using (owner_id = auth.uid());

-- groups: metadata follows conversation membership.
drop policy if exists "groups_select_members" on public.groups;
create policy "groups_select_members"
  on public.groups for select
  to authenticated
  using (public.talkmora_is_conversation_member(conversation_id));

drop policy if exists "groups_insert_creator" on public.groups;
create policy "groups_insert_creator"
  on public.groups for insert
  to authenticated
  with check (exists (
    select 1 from public.conversations c
    where c.id = conversation_id and c.created_by = auth.uid()
  ));

drop policy if exists "groups_update_owner_role" on public.groups;
create policy "groups_update_owner_role"
  on public.groups for update
  to authenticated
  using (exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = groups.conversation_id
      and cm.user_id = auth.uid()
      and cm.role in ('owner', 'admin')
  ));

drop policy if exists "groups_delete_creator" on public.groups;
create policy "groups_delete_creator"
  on public.groups for delete
  to authenticated
  using (exists (
    select 1 from public.conversations c
    where c.id = conversation_id and c.created_by = auth.uid()
  ));

-- calls: participants only.
drop policy if exists "calls_select_participants" on public.calls;
create policy "calls_select_participants"
  on public.calls for select
  to authenticated
  using (
    caller_id = auth.uid()
    or conversation_id is not null and public.talkmora_is_conversation_member(conversation_id)
  );

drop policy if exists "calls_insert_caller" on public.calls;
create policy "calls_insert_caller"
  on public.calls for insert
  to authenticated
  with check (caller_id = auth.uid());

drop policy if exists "calls_update_participants" on public.calls;
create policy "calls_update_participants"
  on public.calls for update
  to authenticated
  using (
    caller_id = auth.uid()
    or conversation_id is not null and public.talkmora_is_conversation_member(conversation_id)
  );

-- ────────────────────────────────────────────────────────────
-- 14. API-role table privileges
--     RLS governs ROWS; GRANTS govern TABLE access. `anon`
--     deliberately receives NO DML privileges, so unauthenticated
--     public access is impossible even if a policy were ever wrong.
-- ────────────────────────────────────────────────────────────
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
alter default privileges in schema public grant all on tables to authenticated, service_role;
alter default privileges in schema public grant all on sequences to authenticated, service_role;

-- ============================================================
-- End of migration. See 20261213_talkmora_batch2_foundation.down.sql
-- for the reversible rollback script.
-- ============================================================
