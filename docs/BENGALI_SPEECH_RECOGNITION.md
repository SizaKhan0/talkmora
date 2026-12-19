# Bengali speech recognition evaluation

## Decision

Use **Shruti Bengali** as the first on-device proof-of-concept candidate for Bengali ↔ English mixed speech, but do not ship it as a production default until it passes TalkMora's own Dhaka/Bangladesh audio test set. Keep ASR optional, lazy-loaded, and on-device. No audio should be uploaded to a third-party ASR service by default.

Model: https://huggingface.co/udgamlabs/shruti-bengali  
Model source: https://github.com/udgamlabs/shruti  
Runtime: Cactus needle WebAssembly engine (Apache-2.0): https://huggingface.co/Cactus-Compute/needle3

## Candidate comparison

| Candidate | Published model/file size | License | Strength | Limit / decision |
|---|---:|---|---|---|
| Shruti Bengali | 29.7 MB quantized .cact file; repository also contains a 223.6 MB fp32 safetensors file | Apache-2.0 | Bengali + English code-switching, on-device WebAssembly, offline after download | Best first POC for mixed speech; benchmark claims are from the model publisher and must be independently checked |
| Vosk Bengali (Zipformer) | 90 MB | Check exact model package license before bundling | Stronger read-Bengali results in the cited comparison | Candidate for a later accuracy comparison; Bengali-only |
| IndicConformer Bengali int8 | 137.7 MB | Check exact model package license before bundling | Strong read-Bengali accuracy | Too large for the first mobile/free-first POC |
| BengaliAI regional Whisper Medium | About 3.06 GB weights | Apache-2.0 | Trained on 10 regional Bengali dialects | Too large for client-side mobile use; not selected |
| Qwen3-ASR 0.6B Bengali fine-tune | About 1.57 GB repository storage | Apache-2.0 | Recent Bengali fine-tune | Too large for client-side mobile use; no inference provider surfaced |

## What the Shruti publisher reports

The model card reports 55.9M parameters and a 29.7 MB 4-bit/8-bit .cact file. It reports 12.6× real-time transcription and 64 MB peak memory on a Samsung Galaxy F62, with the native engine. Its comparison uses 200 clips per test set and reports:

- Mixed Bengali-English conversation (DiarBench, English words scored in Latin script): 36.0% WER.
- Read Bengali (FLEURS): 29.9% WER.
- Read Bengali (Kathbath test-unknown): 22.2% WER.
- It writes 49.7% of English words in Latin script in the tested mixed conversation set.
- It reports zero invented words on 100 silent clips.

These are publisher-reported benchmark results, not independent TalkMora results. The publisher also reports weaknesses: noisy audio, strong accents, rare names, numbers, long technical English, spelling variants, and some English words rendered in Bengali script. Vosk and IndicConformer are more accurate on the cited read-Bengali tests.

Sources:
- https://udgamlabs.com/models/shruti/bengali
- https://huggingface.co/udgamlabs/shruti-bengali
- https://huggingface.co/bengaliAI/tugstugi_bengaliai-regional-asr_whisper-medium

## Runtime packaging decision

Udgam Labs' current model page also describes `shruti-onnx` browser/Node packages (32–53 MB per language), but its own published report says none of the 22 language packages passed all six of its checks (13 were mixed and 9 failed). Do not adopt the ONNX wrapper as a blanket production choice. The browser proof of concept therefore uses the upstream Cactus needle WebAssembly engine directly, matching the model's `.cact` artifact and the official browser example. This still needs TalkMora browser/device testing.

Source: https://udgamlabs.com/models/shruti/bengali

## Browser integration findings

The official Shruti repository includes a browser example with a Web Worker that:
1. Loads the Cactus needle WebAssembly engine off the UI thread.
2. Downloads the quantized model, checks SHA-256, and caches it locally.
3. Receives 16 kHz mono float PCM and returns transcript text.
4. Supports a streaming transcription C API that processes roughly one second of audio at a time.

The official example says audio and transcripts remain on-device; network requests are for engine/model downloads only. It is a good implementation reference, not a drop-in npm SDK.

Reference implementation:
- https://github.com/udgamlabs/shruti/blob/main/examples/browser/shruti-worker.js
- https://github.com/udgamlabs/shruti/blob/main/examples/browser/needle/
- https://github.com/cactus-compute/needle

The upstream Shruti repository is Apache-2.0. The model and the needle engine are Apache-2.0. Preserve the upstream LICENSE and NOTICE attribution if copying or modifying code/assets. The model card's NOTICE identifies its base-model lineage and training datasets.

## Proposed TalkMora implementation

1. Add an optional “Transcribe voice” action beside a recorded voice note and in the Translation voice input area.
2. Ask for microphone permission only after an explicit user action.
3. Convert captured audio to mono 16 kHz float PCM in the browser; do not upload audio for transcription.
4. Run the model in a dedicated Web Worker so the UI remains responsive.
5. Lazy-load the 29.7 MB model only when the user first enables speech recognition; show download progress and allow cancellation.
6. Cache the verified model/engine for repeat offline use. Provide a clear “Remove downloaded speech model” control.
7. Show the transcript as editable text. The user must confirm/edit before sending or translating.
8. Translation remains a separate stage. Never present an ASR transcript as a translation.
9. Keep a graceful fallback: if WebAssembly is unsupported or memory is insufficient, retain normal voice-note recording/playback and offer manual text input.

## Required TalkMora validation before enabling by default

- Record at least 100 consented clips from Bangladesh speakers, including Dhaka colloquial speech, regional accents, Bengali-English code-switching, quiet and noisy settings, and names/places.
- Measure WER/CER and code-switch script handling; compare Shruti with Vosk Bengali and IndicConformer on the same clips.
- Test low-memory Android devices, Chrome/Android, Safari/iOS, Firefox and desktop browsers.
- Test first-download time on slow mobile networks, cache reuse, cancellation, offline restart, and model checksum failures.
- Verify no audio is sent to Supabase, Cloudflare, analytics or any external ASR endpoint during local transcription.
- Keep the feature opt-in until accuracy and privacy checks pass.

## Current status

Research and architecture only. No model, engine, microphone-transcription feature, or new runtime dependency has been added to the production app. This document does not change Supabase, Cloudflare, authentication, or existing user data.
