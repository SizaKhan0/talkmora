-- ============================================================
-- TalkMora — tighten conversation_members INSERT policy (20261221000001)
--
-- Why: the historical member-addition policy ("creator adds conversation
-- members") permits the conversation creator to add ANY user to ANY of their
-- conversations — including a 1:1 'direct' conversation after it exists.
-- That is third-party injection into a private conversation, which must be
-- impossible. Membership of direct conversations must be fixed at creation
-- time (the atomic RPC adds exactly the two participants).
--
-- Reconciled policy set for conversation_members INSERT (permissive, single):
--   * the caller must be the conversation creator (private.is_conversation_creator)
--   * the conversation must be kind = 'group' (direct membership is closed)
--   * the added user must not be the caller (no self-injection duplicates;
--     the owner membership is created by the RPC at creation time)
--
-- IMPORTANT — apply only after the Phase 1 live audit:
--   * Confirm the live INSERT policy name on conversation_members via
--     pg_policies. If it is not "creator adds conversation members", drop the
--     live-named policy in the applied batch as well. Leaving ANY permissive
--     INSERT policy in place would OR-bypass the tightened rule below.
--   * Requires private.is_conversation_creator(uuid) (created by the live
--     security-hardening migration; the repository snapshot 20261214000000
--     documents its definition).
--
-- Rollback: 20261221000001_chat_member_insert_policy.down.sql
-- ============================================================

drop policy if exists "creator adds conversation members" on public.conversation_members;
drop policy if exists "creator adds group conversation members" on public.conversation_members;

create policy "creator adds group conversation members"
on public.conversation_members
for insert
to authenticated
with check (
  private.is_conversation_creator(conversation_id)
  and exists (
    select 1 from public.conversations c
    where c.id = conversation_id and c.kind = 'group'
  )
  and user_id is not null
  and user_id <> (select auth.uid())
);
