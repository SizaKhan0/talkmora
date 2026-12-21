# Chat creation RPCs — contract and security boundaries

`public.create_direct_conversation(p_other uuid) → uuid` and
`public.create_group_conversation(p_title text, p_description text, p_members uuid[]) → uuid`
are the single, atomic creation path for conversations (migration
`20261221000000_chat_creation_atomic_rpc.sql`). `src/lib/db.ts` calls them from
`ensureDirectConversation` / `createGroupConversation`.

## Trust model

| Concern | Rule |
| --- | --- |
| Identity | The creator is **always** `auth.uid()` evaluated server-side. No parameter carries identity; a client-supplied creator id cannot exist in the contract. |
| Authentication | `auth.uid() IS NULL` → `not_authenticated`. Only `authenticated` has `EXECUTE`; `PUBLIC` and `anon` are revoked. |
| Tenant isolation | Members are inserted only for the conversation being created, and only for ids that exist in `auth.users`. Reads of conversations/members/messages remain governed by the existing membership RLS policies. |
| Self-interaction | Direct: `p_other = me` → `invalid_recipient`. Group: the caller is stripped from `p_members` (owner row is written explicitly). |
| Third-party injection | Direct membership is immutable after creation (member-insert policy allows only group conversations — see migration `20261221000001`). Group members can only be chosen by the creator at creation time. |
| Existence/eligibility | Every recipient/member must exist in `auth.users` (`recipient_not_found` / `member_not_found`). |
| Duplicates | Direct conversations are serialized per canonical UUID pair with `pg_advisory_xact_lock(hashtextextended(...))` and re-checked inside the transaction; a concurrent loser reuses the winner's row. Group member lists are de-duplicated; membership inserts use `on conflict do nothing` against `PRIMARY KEY (conversation_id, user_id)`. |
| Atomicity | Function body = one transaction. Any raise/failed statement rolls back conversation + members + group rows together; no orphans. |
| Injection / overload | `plpgsql` with `search_path = ''`, all references schema-qualified; inputs are typed (`uuid`, `uuid[]`, `text`); no dynamic SQL. Group size is bounded by the array the client sends; every element is validated. |
| Overloads | Exactly one signature per function (`create_or_replace`). No competing overloads are introduced. |

## Error contract

| Condition | SQLSTATE message |
| --- | --- |
| Not signed in | `not_authenticated` |
| Missing/empty group title | `title_required` |
| Recipient null, self | `invalid_recipient` |
| Recipient unknown | `recipient_not_found` |
| Group member unknown | `member_not_found` |

`src/lib/db.ts` maps these to user-facing messages; everything else surfaces
the database message.

## Concurrency note (1:1 dedup)

The pair key is `talkmora:direct:<least-uuid>:<greatest-uuid>` hashed with
`hashtextextended`. The advisory lock is transaction-scoped
(`pg_advisory_xact_lock`), so it is released on commit/rollback. This is the
schema-appropriate guard: `conversation_members` carries the pair (one row per
user), so no single-table partial unique index can express "one direct
conversation per pair".

## Operational

- Apply order: `20261221000000` then `20261221000001` (policy tightening),
  each exactly once (see `supabase/migrations/README.md` rules).
- Rollback scripts drop only what each migration created and restore the
  previous member-insert policy exactly.
