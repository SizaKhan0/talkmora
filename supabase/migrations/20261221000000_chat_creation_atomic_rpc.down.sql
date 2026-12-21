-- Rollback for 20261221000000_chat_creation_atomic_rpc.
-- Drops only the two RPCs; no data is touched.
drop function if exists public.create_direct_conversation(uuid);
drop function if exists public.create_group_conversation(text, text, uuid[]);
