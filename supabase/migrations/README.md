# TalkMora — database migration history

The **live Supabase project is the source of truth** for schema state.

- **Live project:** `rnylwhiuemuwimljgeoi` (`https://rnylwhiuemuwimljgeoi.supabase.co`)
- **Live schema:** 8 application tables — `profiles`, `user_settings`, `conversations`,
  `conversation_members`, `messages`, `contacts`, `groups`, `calls` — with RLS on
  every user-facing table.

## Files in this folder

| File | Status |
| --- | --- |
| `20261214000000_talkmora_foundation.sql` | Baseline foundation migration (profiles, user_settings, conversations, conversation_members, messages + triggers + RLS). Matches the live project's foundation. |
| `_superseded/20261213_talkmora_batch2_foundation.sql` (+ `.down.sql`) | **Do not run.** Authored for an earlier throwaway project (`fxozxupulpvlxrphprzf`); never applied to the live project. Reference only. |

The live project's migration history records **3 applied migrations**. The
foundation above covers the core schema; the remaining history entries (which
created `contacts`, `groups`, `calls`, and any later adjustments) are mirrored
here as matching snapshot files once the live `list_migrations` history can be
read again (the Supabase connector account needs reauthentication — see the
batch report). Until then, treat the live database itself as authoritative and
**do not re-apply anything**.

## Rules

1. **Never re-apply an already-applied migration to the live database.** The
   live migration history is preserved exactly as recorded.
2. New schema changes are committed here as `<timestamp>_<name>.sql` (up) with a
   matching `<timestamp>_<name>.down.sql` (rollback), applied **once** to the
   live project.
3. Migrations must be **additive and reversible** where possible; never DROP or
   DELETE live data without explicit approval.
4. Key live-schema details the frontend depends on (see `src/lib/db.ts`):
   `messages.message_type` + `messages.body` + `messages.media_path`;
   `conversations` has **no** `avatar_url`; `conversation_members.last_read_at`;
   profile usernames match `^[a-z0-9_]{3,24}$`.
