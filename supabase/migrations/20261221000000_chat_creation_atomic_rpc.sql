-- ============================================================
-- TalkMora — atomic chat creation RPCs (20261221000000)
--
-- Why: conversation creation from the client runs as several separate
-- PostgREST statements (INSERT conversations, INSERT conversation_members,
-- INSERT groups). Two verified problems with that shape:
--   1. An INSERT that returns the new row (INSERT ... RETURNING, i.e.
--      `.select()` after `.insert()`) is checked against the conversations
--      SELECT policy before the creator's membership row exists, so RLS
--      raises "new row violates row-level security policy for table
--      conversations" even when the INSERT WITH CHECK passes.
--   2. The multi-statement flow is not atomic: a failure between statements
--      leaves orphaned conversation/group rows, and concurrent "open chat"
--      requests can create duplicate direct conversations.
--
-- These SECURITY DEFINER functions perform each creation in ONE transaction
-- with the identity derived strictly from auth.uid() on the server.
--
-- Security boundaries (see docs/CHAT_CREATION_RPC.md):
--   * No client-supplied identity: creator/owner is always (select auth.uid()).
--   * auth.uid() must be non-NULL or the call raises 'not_authenticated'.
--   * Direct chats: recipient must exist, must not be the caller, and the
--     pair is serialized with pg_advisory_xact_lock over the canonical
--     sorted UUID pair so concurrent callers cannot create duplicates.
--   * Groups: title required; member ids are null-stripped, self-stripped and
--     de-duplicated; every member must exist in auth.users.
--   * SECURITY DEFINER is required so the inserts are atomic and immune to
--     the INSERT ... RETURNING / SELECT-policy interaction; the function
--     never bypasses authorization decisions — it hard-codes the ONLY two
--     permitted creation rules (direct pair / group with validated members).
--   * search_path is pinned to '' and all references are schema-qualified.
--   * EXECUTE is granted to `authenticated` only; PUBLIC/anon are revoked.
--   * Any error aborts the whole function (single transaction), so a failed
--     membership/group insert can never leave orphaned conversation rows.
--
-- Prerequisites (verified in Phase 1 live audit before applying):
--   * public.conversations(id, kind, title, created_by, created_at, updated_at)
--   * public.conversation_members(conversation_id, user_id, role, ...)
--     with PRIMARY KEY (conversation_id, user_id)
--   * public.groups(conversation_id, description)
-- Rollback: 20261221000000_chat_creation_atomic_rpc.down.sql
-- ============================================================

create or replace function public.create_direct_conversation(p_other uuid)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_pair_key text;
  v_existing uuid;
  v_conv uuid;
begin
  if v_me is null then
    raise exception 'not_authenticated';
  end if;
  if p_other is null or p_other = v_me then
    raise exception 'invalid_recipient';
  end if;
  if not exists (select 1 from auth.users u where u.id = p_other) then
    raise exception 'recipient_not_found';
  end if;

  -- Serialize creation per user pair (canonical order) so two concurrent
  -- "open chat" requests cannot both pass the duplicate check below.
  v_pair_key := 'talkmora:direct:' || least(v_me, p_other)::text || ':' || greatest(v_me, p_other)::text;
  perform pg_advisory_xact_lock(hashtextextended(v_pair_key, 0));

  -- Reuse an existing direct conversation between the same pair, if any.
  select c.id into v_existing
  from public.conversations c
  join public.conversation_members m1
    on m1.conversation_id = c.id and m1.user_id = v_me
  join public.conversation_members m2
    on m2.conversation_id = c.id and m2.user_id = p_other
  where c.kind = 'direct'
  limit 1;
  if v_existing is not null then
    return v_existing;
  end if;

  insert into public.conversations (kind, created_by)
  values ('direct', v_me)
  returning id into v_conv;

  insert into public.conversation_members (conversation_id, user_id, role)
  values (v_conv, v_me, 'owner'), (v_conv, p_other, 'member')
  on conflict do nothing;

  return v_conv;
end;
$$;

create or replace function public.create_group_conversation(
  p_title text,
  p_description text,
  p_members uuid[]
)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_clean_title text := nullif(trim(coalesce(p_title, '')), '');
  v_members uuid[];
  v_member uuid;
  v_conv uuid;
begin
  if v_me is null then
    raise exception 'not_authenticated';
  end if;
  if v_clean_title is null then
    raise exception 'title_required';
  end if;

  -- Normalize participants: drop NULLs and the caller, de-duplicate.
  select coalesce(array_agg(distinct m), '{}'::uuid[])
  into v_members
  from unnest(coalesce(p_members, '{}'::uuid[])) as m
  where m is not null and m <> v_me;

  foreach v_member in array v_members loop
    if not exists (select 1 from auth.users u where u.id = v_member) then
      raise exception 'member_not_found';
    end if;
  end loop;

  insert into public.conversations (kind, title, created_by)
  values ('group', v_clean_title, v_me)
  returning id into v_conv;

  insert into public.groups (conversation_id, description)
  values (v_conv, nullif(trim(coalesce(p_description, '')), ''));

  insert into public.conversation_members (conversation_id, user_id, role)
  values (v_conv, v_me, 'owner')
  on conflict do nothing;

  if array_length(v_members, 1) > 0 then
    insert into public.conversation_members (conversation_id, user_id, role)
    select v_conv, m, 'member'
    from unnest(v_members) as m
    on conflict do nothing;
  end if;

  return v_conv;
end;
$$;

-- Minimum execution privileges only.
revoke all on function public.create_direct_conversation(uuid) from public, anon;
revoke all on function public.create_group_conversation(text, text, uuid[]) from public, anon;
grant execute on function public.create_direct_conversation(uuid) to authenticated;
grant execute on function public.create_group_conversation(text, text, uuid[]) to authenticated;
