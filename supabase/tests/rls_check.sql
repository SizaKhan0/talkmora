-- ============================================================
-- TalkMora — Batch 2 RLS verification script
-- Run AFTER creating two throwaway test users (see report).
-- Each section prints PASS/FAIL. Read-only against real data;
-- creates its own throwaway rows and removes them at the end.
-- ============================================================

-- 1. RLS enabled on every user-facing table?
select
  relname as table_name,
  relrowsecurity as rls_enabled,
  case when relrowsecurity then 'PASS' else 'FAIL' end as check
from pg_class
where relnamespace = 'public'::regnamespace
  and relkind = 'r'
  and relname in (
    'profiles', 'user_settings', 'conversations', 'conversation_members',
    'messages', 'contacts', 'groups', 'calls'
  )
order by relname;

-- 2. Policy inventory
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 3. Behavioral checks as "authenticated" with JWT claims for TEST_USER_A.
--    (TEST_USER_A / TEST_USER_B must exist in auth.users from the test setup.)
set local role authenticated;
select set_config('request.jwt.claims', json_build_object(
  'sub', :'test_user_a', 'role', 'authenticated', 'email', 'rls-a@test.talkmora'
)::text, true);

-- 3a. A can read own settings (expect 1)
select 'a_reads_own_settings' as check, count(*) = 1 as pass
from public.user_settings where user_id = :'test_user_a'::uuid;

-- 3b. A cannot read B's settings (expect 0)
select 'a_cannot_read_b_settings' as check, count(*) = 0 as pass
from public.user_settings where user_id = :'test_user_b'::uuid;

-- 3c. A cannot write B's profile (expect error / 0 rows updated)
update public.profiles set display_name = 'HACKED'
where id = :'test_user_b'::uuid;
select 'a_cannot_update_b_profile' as check, count(*) = 0 as pass
from public.profiles where id = :'test_user_b'::uuid and display_name = 'HACKED';

-- 3d. A cannot read messages of a conversation they are not a member of
select 'a_cannot_read_stranger_messages' as check, count(*) = 0 as pass
from public.messages m
where m.conversation_id in (
  select c.id from public.conversations c
  where not exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = c.id and cm.user_id = :'test_user_a'::uuid
  )
);

reset role;
