# TalkMora chat media storage

## Status

This is a reviewed, unapplied migration proposal. It is not deployed to the production Supabase project.

## Storage contract

- Bucket: `chat-media`
- Visibility: private
- Object path: `<conversation_id>/<uploader_user_id>/<uuid>-<safe_filename>`
- Maximum object size: 50 MiB (the Supabase Free-plan ceiling; lower it if the project plan or product policy requires)
- MIME allow-list: JPEG, PNG, WebP, GIF, selected audio/video formats, PDF, and plain text.
- Uploads must use `upsert: false`. There is deliberately no UPDATE policy.
- The existing `identity-documents` bucket is not used for chat media.

## Access model

The migration relies on the existing `private.is_conversation_member(uuid)` helper:
- A signed-in conversation member can read objects for that conversation.
- A member can upload only under their own user-id folder.
- A member can delete only objects in their own user-id folder.
- Non-members and anonymous users cannot access the bucket.

The existing `messages` table already has `message_type` and `media_path`; this proposal does not alter existing message rows or add a table.

## Frontend integration contract

Use the already-configured Supabase browser client and the signed-in user's session. Never use a service-role/secret key in the browser.

1. Validate file size and MIME type in the UI for fast feedback; the bucket limits remain the enforcement boundary.
2. Upload to `chat-media` using a unique object path and `upsert: false`.
3. Insert a `messages` row with the conversation id, current sender id, `message_type` (`image` or `file`), a user-visible filename in `body`, and the object path in `media_path`.
4. If message insertion fails, remove the just-uploaded object to avoid an orphan.
5. For display/download, create short-lived signed URLs only after the message has been read through the existing conversation RLS policy. Never make the bucket public.
6. Voice notes are recorded in the browser with `MediaRecorder`, uploaded as private audio objects, and played back through short-lived signed URLs. If microphone permission is denied or recording is unsupported, show a clear error and do not create a placeholder message.
7. Treat the uploaded filename as untrusted text; escape it in the UI and never use it as an object path.

## Rollout checklist

- Review and apply the migration only after the live project migration-history drift is reconciled.
- Confirm the bucket is private and the MIME/size restrictions match product requirements.
- Test as two members of the same conversation: upload, list, download, and delete.
- Test as a non-member and an anonymous visitor: read, upload, and delete must fail.
- Test that a member cannot upload into another member's user-id folder.
- Test the upload and message-insert failure cleanup paths.
- Do not enable public URLs or reuse the identity-verification bucket.
