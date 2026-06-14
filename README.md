# OpenSign

Real-time, client-side sign language communication PWA built with Next.js 14, MediaPipe Hands, and hybrid ML (rule-based A–Z + LSTM words).

## Architecture

```mermaid
flowchart TB
  subgraph client [Browser Client Only]
    Camera[CameraFeed] --> MP[MediaPipe Hands 21 landmarks]
    MP --> Norm[Landmark Normalization]
    Norm --> Letter[RuleBased A-Z Classifier]
    Norm --> Buffer[30-frame Sequence Buffer]
    Buffer --> LSTM[TF.js LSTM Word Classifier]
    Letter --> Merge[Prediction Merger + Confidence]
    LSTM --> Merge
    Merge --> Transcript[TranscriptPanel]
    Transcript --> TTS[Web Speech API]
    Transcript --> History[localStorage History]
    Training[Training Mode] --> IDB[(IndexedDB Custom Models)]
    IDB --> Merge
  end
  SW[Service Worker via next-pwa] --> Cache[Precache App Shell + WASM + Models]
```

## Features

- **Hybrid recognition:** Rule-based ASL fingerspelling (A–Z) + TF.js LSTM for 20 common words
- **Training mode:** Record 30 samples, browser fine-tuning, IndexedDB storage, JSON import/export
- **Two-way communication:** Live transcript, TTS, quick replies, conversation history
- **PWA / offline:** Model precaching, install prompt, offline fallback, background sync worker
- **Accessibility:** WCAG-oriented labels, high contrast, reduced motion, EN/RU/KZ i18n
- **Privacy:** All processing on-device; no video transmission

## Quick Start

```bash
npm install          # also copies MediaPipe WASM + generates bootstrap model + icons
npm run dev          # http://localhost:3000
npm run build
npm run start
```

### Post-install scripts

| Script | Purpose |
|--------|---------|
| `scripts/copy-mediapipe.mjs` | Copies `@mediapipe/hands` WASM to `public/models/mediapipe/` |
| `scripts/generate-word-model.mjs` | Creates bootstrap TF.js LSTM in `public/models/word-classifier/` |
| `scripts/generate-icons.mjs` | Generates PWA icons |

## Improving Word Recognition

The shipped LSTM uses bootstrap weights. For production accuracy, collect real landmark sequences and train with Python:

```bash
pip install tensorflow pandas numpy
python scripts/train-word-model.py --data data/sequences.json --out public/models/word-classifier
```

JSON format: `[{"label": "hello", "frames": [[63 floats], ...]}, ...]` (30 frames × 63 features).

## PWA Install

1. Build for production: `npm run build && npm run start`
2. Open in Chrome/Edge over HTTPS (or localhost)
3. Click **Install OpenSign** when prompted, or use browser install menu

Offline models are cached under `/models/**` via service worker (CacheFirst).

## Testing

```bash
npm test              # Vitest unit tests
npm run test:e2e      # Playwright E2E (starts dev server)
```

## Project Structure

```
src/
  app/              # Next.js App Router pages
  components/       # UI, camera, recognition, communication, training
  hooks/            # useCamera, useMediaPipe, useGestures, useTTS, useTensorFlow
  lib/              # MediaPipe, TensorFlow, gestures, storage, i18n
  types/            # Shared TypeScript types
  worker/           # Background sync service worker extension
public/
  models/           # MediaPipe WASM + TF.js word classifier
  icons/            # PWA icons
  manifest.json
scripts/            # Asset copy, model generation, Python training
```

## Contributing

See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md). PRs welcome for gesture datasets, i18n improvements, and accessibility fixes.

## License

MIT — see [LICENSE](./LICENSE)
