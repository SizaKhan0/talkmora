# TalkMora

**Speak Freely. Connect Globally.**

TalkMora is an international multilingual communication platform — a clean, WhatsApp-inspired
messaging experience with built-in translation, voice translation and (planned) multilingual calls.

> **Current status: UI foundation — WhatsApp-inspired minimal interface.**
> The chat interface, translation, voice, calls, contacts, groups and settings screens are live with
> realistic demo data. Nothing in this build pretends to be a working backend: demo outputs are
> clearly labelled, and every unimplemented control explains what is missing.

## Brand palette — TalkMora signature colors

| Role | Color | Hex |
| ---- | ----- | --- |
| Primary identity, sidebar & navigation | Deep Navy | `#152840` |
| Light backgrounds & soft surfaces | Champagne Cream | `#F0D5AF` |
| Highlights, premium details & accents | Caramel Bronze | `#B67A42` |
| Secondary UI, muted icons & borders | Slate Blue | `#647789` |

Light and dark themes are both built from these four signature colors (with text-safe
tints for accessibility). No unrelated accent colors are used.

## Stack

- **Vite + React 18 + TypeScript** — fast, typed frontend foundation
- **Tailwind CSS** — design tokens for the Deep Navy / Champagne Cream / Caramel Bronze /
  Slate Blue luxury palette, in light and dark themes
- **React Router** — 7 destinations with a three-panel desktop chat layout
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

## What's included

- **Three-panel chat layout** (desktop): left navigation (Chats, Translation, Voice, Calls, Contacts,
  Groups, Settings), middle conversation list with search, right conversation panel
- **Chat experience**: message bubbles with read receipts, demo translations under original text,
  auto-translate preference per conversation, voice-message UI, attachment/emoji controls,
  new-chat contact picker
- **Translation**: language pair selector with swap, copy/clear/listen controls, history — powered by
  an honest **demo phrasebook** (unmatched text shows no fake output)
- **Voice**: interactive recording prototype with clearly simulated sessions
- **Calls / Contacts / Groups / Settings**: simple, focused screens
- **Light & dark themes** with a working switch
- **Responsive**: three-panel desktop → compact tablet rail → WhatsApp-style mobile flow
  (chat list first, conversation as a full screen, bottom tab bar)

## Honest limitations

- Translations come from a **preset demo phrasebook** and are labelled "Demo" — no AI provider is
  connected.
- Calls, voice capture, attachments and sign-out are **interface previews**: their controls show
  explanatory notices instead of pretending to work.
- New chats and groups are created **locally in the browser session** and labelled as demo data.
- All people, conversations and calls are fictional demo content (`src/lib/demo-data.ts`); a few
  avatar images are AI-generated for the demo.

## Environment

Copy `.env.example` to `.env.local` to prepare for future batches. No credentials are required to
run the UI, and no keys are ever committed.

## Roadmap

- **Next** — Supabase authentication, user profiles, database foundation
- **Later** — LiveKit calls & rooms, Hugging Face translation/speech, Cloudflare R2 media storage
