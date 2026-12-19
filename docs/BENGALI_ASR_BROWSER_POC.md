# Bengali ASR browser proof of concept

## Status

Experimental and opt-in. This branch adds local audio-file transcription to the Translation page. It does not add live microphone transcription, streaming captions, chat auto-transcription, or machine translation. The existing translation output remains explicitly marked as demo data.

## Runtime and assets

- Model: `udgamlabs/shruti-bengali`, Apache-2.0; quantized Cactus `.cact` file, 29,742,459 bytes (about 29.7 MB).
- Engine: Cactus needle WebAssembly browser build, Apache-2.0, pinned to Shruti repository commit `93e843aeb032026fd3d3614c8624e64feb164dbf`.
- Engine JS SHA-256: `a675c66f506a1b6f922d852c0cc0b82a843ce9d0fab6a80a408106f516df126f`.
- Engine WASM SHA-256: `a6f87da3e7a9e83c13982979f115cf0afa4b1a63641e58f31aa87dec8afd13d2`.
- Model SHA-256: `0a423c25f534e2099b43bc4e826018978c44a9f523cea19125686883a2a7c572`.
- Model download URL: Hugging Face `resolve/main`; exact SHA-256 is checked before loading, so a changed artifact is rejected rather than silently executed.
- Engine JS/WASM are fetched from jsDelivr at the pinned upstream Git commit. The JavaScript is checksum-verified before being evaluated from a Blob URL; the WASM is also checksum-verified.

## Privacy and storage

- The selected audio file is decoded in the browser and converted to 16 kHz mono float PCM.
- PCM is transferred to a same-origin Web Worker for inference. It is not uploaded to Supabase, Cloudflare, analytics, Hugging Face, or any ASR API.
- Only model/runtime assets are downloaded. Verified assets may be cached in the browser Cache Storage for repeat/offline use.
- If persistent browser storage is unavailable, the session can still use verified assets in memory, but the user may need to download them again later.
- The feature is opt-in: no model download starts until the user presses **Load speech model**.

## Current UI flow

1. Open Translation and explicitly load the speech model.
2. Select an audio file (up to 50 MB).
3. Transcribe locally.
4. Review/edit the transcript.
5. Explicitly move the transcript into the text input.

The model is not a translation engine. The current phrasebook translation panel remains a demo and must not be presented as real machine translation.

## Known limitations / release gates

- Browser-level execution has not yet been manually verified on production Cloudflare Pages. GitHub CI only verifies typecheck, lint, and build.
- The engine JS/WASM currently come from a pinned external CDN URL. For production, evaluate self-hosting these assets on the TalkMora Cloudflare Pages origin after reviewing binary size, deployment, license and caching impact.
- The model publisher reports weaknesses with noisy audio, strong accents, unfamiliar names, numbers, punctuation, and script choice for English words. Benchmark figures are publisher-reported, not TalkMora validation.
- No microphone capture or one-second streaming transcription is wired into TalkMora yet.
- Test Chrome/Android, Safari/iOS, Firefox and desktop browsers, low-memory devices, offline cache, interrupted downloads, corrupted-cache recovery, and Bengali-English code-switching before enabling by default.
- Collect at least 100 consented Bangladesh voice samples for independent WER/CER evaluation. Keep transcripts editable and user-confirmed.

## Upstream attribution

The browser worker is an adaptation of the Shruti browser example by Udgam Labs. Shruti Bengali is based on Shruti Hindi and Cactus Whistle. The WebAssembly engine is Cactus needle by Cactus Compute. Both projects are Apache-2.0. See `public/THIRD_PARTY_NOTICES.txt` and `LICENSES/Apache-2.0.txt`.

References:
- https://huggingface.co/udgamlabs/shruti-bengali
- https://github.com/udgamlabs/shruti/tree/93e843aeb032026fd3d3614c8624e64feb164dbf/examples/browser
- https://huggingface.co/Cactus-Compute/needle3
