# TalkMora — database migration history

The **live Supabase project is the source of truth** for schema state.

- **Live project:** `rnylwhiuemuwimljgeoi`
- **Live schema:** 8 application tables — `profiles`, `user_settings`, `conversations`,
  `conversation_members`, `messages`, `contacts`, `groups`, and `calls`.
  RLS is enabled on all 8 tables.

## Confirmed live migration ledger

The Supabase migration ledger was read directly and currently records these five
applied migrations:

| Version | Live migration name | Repository status |
| --- | --- | --- |
| `20261213184945` | `talkmora_foundation_core` | Applied in live DB; original SQL body is not preserved in this repository. |
| `20261213184956` | `talkmora_contacts_groups_calls` | Applied in live DB; original SQL body is not preserved in this repository. |
| `20261213185005` | `talkmora_security_hardening` | Applied in live DB; original SQL body is not preserved in this repository. |
| `20261213203033` | `revoke_anon_table_privileges` | Applied once; source and rollback are preserved below. |
| `20261213203401` | `lock_down_public_schema_for_anon` | Applied once; source and rollback are preserved below. |

Do not reconstruct or re-apply the first three migrations. Their exact ledger
entries are preserved in Supabase; the live database remains authoritative.

## Files in this folder

| File | Status |
| --- | --- |
| `20261214000000_talkmora_foundation.sql` | Core schema baseline/snapshot for a **new** TalkMora project. It is not an instruction to re-run it on the existing live project. |
| `20261213203033_revoke_anon_table_privileges.sql` (+ `.down.sql`) | Matches the fourth live migration. Removes direct table, sequence and helper-function privileges from `anon`, and updates defaults for objects created by the PostgreSQL migration role. |
| `20261213203401_lock_down_public_schema_for_anon.sql` (+ `.down.sql`) | Matches the fifth live migration. Removes `public` schema access from `anon` and `PUBLIC`; authenticated and service roles retain access. Supabase Auth endpoints are unaffected. |
| `_superseded/20261213_talkmora_batch2_foundation.sql` (+ `.down.sql`) | **Do not run.** Authored for an earlier throwaway project (`fxozxupulpvlxrphprzf`); never applied to the live project. Reference only. |

## Rules

1. **Never re-apply an already-applied migration to the live database.**
2. New schema changes are committed as `<timestamp>_<name>.sql` with a matching
   `.down.sql` rollback file, and applied once.
3. Migrations must be additive and reversible where possible; never DROP or
   DELETE live data without explicit approval.
4. Key live-schema details used by `src/lib/db.ts`: `messages.message_type`,
   `messages.body`, `messages.media_path`; `conversations` has no
   `avatar_url`; `conversation_members.last_read_at`; profile usernames match
   `^[a-z0-9_]{3,24}$`.
