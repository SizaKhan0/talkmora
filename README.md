# TalkMora

**Speak Freely. Connect Globally.**

TalkMora is an international multilingual communication platform — messaging, translation, voice
translation, live conversation and calls across languages, in one premium workspace.

> **Current status: Build Batch 1 — Premium App Foundation.**
> The full UI, navigation and theming are live with realistic demo data. Supabase authentication,
> real translation, and real-time calls arrive in the next build batches. Nothing in this build
> pretends to be a working AI/calling backend: demo outputs are labelled, and every unimplemented
> control explains what is missing.

## Stack

- **Vite + React 18 + TypeScript** — fast, typed frontend foundation
- **Tailwind CSS** — design tokens for polished light & dark themes
- **React Router** — 11 application pages with a responsive shell
- **Integration points prepared** (not connected): Supabase, LiveKit, Hugging Face, Cloudflare
  (`src/integrations/`, configured via `.env.local` — see `.env.example`)

## Getting started

```bash
npm install
npm run dev        # start the dev server (http://localhost:5173)
```

## Scripts

| Script              | Purpose                              |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the development server         |
| `npm run build`     | Type-check + production build        |
| `npm run typecheck` | TypeScript checks only               |
| `npm run lint`      | ESLint (flat config, strict TS)      |
| `npm run preview`   | Preview the production build         |

## What's included (Batch 1)

- **App shell** — responsive sidebar, top bar (search, notifications, theme switch, profile menu),
  mobile drawer + bottom tab bar
- **Dashboard** — welcome hero, quick actions, stats, recent conversations, quick translation panel,
  recent calls, favorite languages
- **Messages** — conversation list, individual & group chats, composer, voice-message UI, original +
  demo-translated message display, auto-translate preference
- **Translation** — language pair selector with swap, copy/clear/listen controls, history, and an
  honest demo phrasebook (Bangla, English, Arabic, Hindi, Spanish, French, Chinese, Japanese + 16 more)
- **Voice Translation** — interactive recording prototype with clearly simulated sessions
- **Live Conversation** — multilingual room UI with participants and live captions (preview room)
- **Calls, Contacts, Groups, Media & Files, Settings, Profile** — all with realistic sample content
- **Light & dark themes** with a working switch (light / dark / system)

## Honest limitations

- Translations come from a **preset demo phrasebook** and are labelled "Demo" — no AI provider is
  connected, and unmatched text shows no fake output.
- Calls, live rooms, voice capture and sign-in are **interface previews** only. Their controls show
  explanatory notices instead of pretending to work.
- All content is fictional demo data stored in `src/lib/demo-data.ts`.

## Environment

Copy `.env.example` to `.env.local` to prepare for future batches. No credentials are required to
run the UI, and no keys are ever committed.

## Roadmap

- **Batch 2** — Supabase authentication, user profiles, database foundation
- **Later** — LiveKit calls & rooms, Hugging Face translation/speech, Cloudflare R2 media storage
