-- Rollback for 20261221000001_chat_member_insert_policy.
-- Restores the previous permissive creator-adds-members policy.
drop policy if exists "creator adds group conversation members" on public.conversation_members;

create policy "creator adds conversation members"
on public.conversation_members
for insert
to authenticated
with check (private.is_conversation_creator(conversation_id));
