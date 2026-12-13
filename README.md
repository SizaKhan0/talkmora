# TalkMora

**Speak Freely. Connect Globally.**

TalkMora is an international multilingual communication platform with a clean, mobile-first messaging experience and a premium, distinctive visual identity.

> **Current status (14 Dec 2026):** The React + TypeScript application is deployed to GitHub Pages. The latest production build, TypeScript check and ESLint workflow passed. Supabase client configuration is injected into the Pages build, and the repository contains authentication flows plus database access/migration foundations. **Live signup, email delivery, password recovery and cross-user data flows still require end-to-end verification**; a successful build is not proof that those flows work.

## Live preview

- **Website:** https://sizakhan0.github.io/talkmora/
- **Deployment workflow:** https://github.com/SizaKhan0/talkmora/actions/workflows/deploy-pages.yml
- **Quality workflow:** https://github.com/SizaKhan0/talkmora/actions/workflows/ci.yml

## Brand palette

| Role | Color | Hex |
| ---- | ----- | --- |
| Primary identity, navigation | Deep Navy | `#152840` |
| Light surfaces | Champagne Cream | `#F0D5AF` |
| Premium highlights | Caramel Bronze | `#B67A42` |
| Secondary UI and borders | Slate Blue | `#647789` |

Both light and dark themes use this signature palette with accessible text-safe tints.

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS and React Router
- Supabase JS client for authentication and user-scoped data access (RLS)
- GitHub Actions + GitHub Pages deployment
- Integration points prepared, but not connected: LiveKit, Hugging Face translation/speech, and Cloudflare media services

## Included in the current application

- Responsive three-panel desktop chat layout and compact mobile navigation
- Chats, Translation, Voice, Calls, Contacts, Groups and Settings destinations
- Passwordless authentication entry points: Google OAuth, phone-number SMS OTP, and email six-digit OTP (provider dashboard setup and live delivery tests still required)
- Profile and preference management UI
- Supabase data-access layer and SQL foundation migration
- Light/dark theme switch and responsive layouts

Provider setup instructions: [docs/AUTH_PROVIDER_SETUP.md](docs/AUTH_PROVIDER_SETUP.md).

## Current limitations — do not mistake previews for production features

- **Translation:** preset phrasebook demo only; no live AI translation provider is connected.
- **Voice:** recording/translation flow is simulated; speech recognition and generated speech are not connected.
- **Calls:** call UI/history foundation only; LiveKit calling, translated live captions and group rooms are not connected.
- **Media:** attachment controls are not a production upload pipeline; Cloudflare R2 is not connected.
- **Authentication:** Google OAuth, email OTP and phone SMS OTP flows are implemented in the app. Live provider setup is still required: configure Google OAuth credentials, change Supabase's Magic Link email template to render `{{ .Token }}`, and connect an SMS provider. Phone SMS may incur per-message charges. Do not mark live auth as verified until real OTP delivery and OAuth callback tests pass.
- **Database:** schema and RLS foundations are in the repository. The live project's migration history must be checked before applying any SQL; never re-apply an existing migration or overwrite user data.

## Local development

```bash
npm install
npm run dev
```

Useful checks:

```bash
npm run typecheck
npm run lint
npm run build
```

Copy `.env.example` to `.env.local` for local Supabase configuration. Only a publishable/anon key belongs in browser code; never put a service-role or secret key in frontend variables or Git.

## Remaining roadmap

1. Finish provider setup and verify live auth end-to-end: Google OAuth; email OTP delivery/verification; phone SMS OTP delivery/verification; logout; profile creation; and RLS isolation.
2. Verify profile creation/editing and RLS-isolated data access with separate test accounts.
3. Complete persistent chat, contact and group workflows; test message delivery and read state.
4. Connect a genuinely usable no-cost text-translation provider and add provider/error/rate-limit handling.
5. Connect speech recognition, translation and text-to-speech for voice mode.
6. Add LiveKit token service and real 1:1/group calls with translated captions.
7. Add secure media upload/storage and delivery.
8. Run accessibility, responsive, security and production smoke tests before public launch.
