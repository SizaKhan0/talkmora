-- ============================================================
-- ⚠️  SUPERSEDED — DO NOT RUN AGAINST THE LIVE DATABASE ⚠️
-- This file targeted the earlier throwaway project
-- `fxozxupulpvlxrphprzf`, NOT the live project `rnylwhiuemuwimljgeoi`.
-- The live project already contains this schema via its own
-- migration history. Kept for reference only.
-- See supabase/migrations/README.md.
-- ============================================================

-- ============================================================
-- TalkMora — Batch 2 rollback (REVERSIBLE MIGRATION SUPPORT)
-- Migration: 20261213_talkmora_batch2_foundation (DOWN)
--
-- ⚠️  Only run with explicit approval. This drops the Batch 2
--     objects created by the up migration. It does not touch
--     auth.users or any data outside the TalkMora schema objects.
-- ============================================================

drop policy if exists "calls_update_participants"     on public.calls;
drop policy if exists "calls_insert_caller"           on public.calls;
drop policy if exists "calls_select_participants"     on public.calls;
drop policy if exists "groups_delete_creator"         on public.groups;
drop policy if exists "groups_update_owner_role"      on public.groups;
drop policy if exists "groups_insert_creator"         on public.groups;
drop policy if exists "groups_select_members"         on public.groups;
drop policy if exists "contacts_delete_own"           on public.contacts;
drop policy if exists "contacts_insert_own"           on public.contacts;
drop policy if exists "contacts_select_own"           on public.contacts;
drop policy if exists "messages_delete_own"           on public.messages;
drop policy if exists "messages_update_own"           on public.messages;
drop policy if exists "messages_insert_member_sender" on public.messages;
drop policy if exists "messages_select_members"       on public.messages;
drop policy if exists "members_delete_rules"          on public.conversation_members;
drop policy if exists "members_insert_rules"          on public.conversation_members;
drop policy if exists "members_select_visible"        on public.conversation_members;
drop policy if exists "conversations_delete_creator"     on public.conversations;
drop policy if exists "conversations_update_owner_role"  on public.conversations;
drop policy if exists "conversations_insert_authenticated" on public.conversations;
drop policy if exists "conversations_select_members"   on public.conversations;
drop policy if exists "user_settings_delete_own"      on public.user_settings;
drop policy if exists "user_settings_update_own"      on public.user_settings;
drop policy if exists "user_settings_insert_own"      on public.user_settings;
drop policy if exists "user_settings_select_own"      on public.user_settings;
drop policy if exists "profiles_delete_own"           on public.profiles;
drop policy if exists "profiles_update_own"           on public.profiles;
drop policy if exists "profiles_insert_own"           on public.profiles;
drop policy if exists "profiles_select_authenticated" on public.profiles;

revoke all on all tables in schema public from authenticated, service_role;
revoke usage on schema public from authenticated, service_role;

drop trigger if exists talkmora_on_auth_user_created on auth.users;
drop trigger if exists talkmora_touch_conversations on public.conversations;
drop trigger if exists talkmora_touch_user_settings on public.user_settings;
drop trigger if exists talkmora_touch_profiles on public.profiles;

drop function if exists public.talkmora_is_conversation_member(uuid);
drop function if exists public.talkmora_handle_new_user();
drop function if exists public.talkmora_touch_updated_at();

drop table if exists public.calls;
drop table if exists public.groups;
drop table if exists public.contacts;
drop table if exists public.messages;
drop table if exists public.conversation_members;
drop table if exists public.conversations;
drop table if exists public.user_settings;
drop table if exists public.profiles;
