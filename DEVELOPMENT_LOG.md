# TechAnim — Development Log & Task Tracker

> This document is structured for AI continuity. Each entry describes what was built, why, and what remains to be done.

---

## Status Legend

- ✅ **Complete** — Feature implemented and functional
- 🔶 **In Progress** — Partially implemented or needs follow-up
- ⬜ **Not Started** — Planned but not yet begun

---

## Phase 1: Core Application Foundation

| Task | Status | Details |
|---|---|---|
| React 19 SPA scaffold with Vite + TypeScript | ✅ | `src/main.tsx`, `src/App.tsx`, `src/index.css` with Tailwind v4 theme |
| Express server with Vite middleware | ✅ | `server.ts` — serves SPA in dev, static in prod |
| Zod schema definitions for VideoConfig + scenes | ✅ | `src/types.ts` — full validation pipeline |
| 4 visual template components | ✅ | TitleCard, CodeEditor, CallStack, EventLoop — all with 3 theme variants |
| SceneRenderer dispatcher | ✅ | Routes scene data to correct template component |
| In-browser timeline player (play/pause/scrub/speed) | ✅ | State-driven playback in `App.tsx` |
| 3 built-in preset configurations | ✅ | JS Closures, Event Loop, QuickSort (`src/presets.ts`) |
| SceneFormEditor (interactive parameter editor) | ✅ | `SceneFormEditor.tsx` — form fields for every template type |
| JSON config upload + validate + apply | ✅ | File upload, paste, Zod server-side validation, apply |

### Implementation Notes (Phase 1)
- Timeline player uses `setInterval` at 10fps for progress updates. Not frame-accurate.
- `App.tsx` is monolithic (~1437 lines). Refactoring into smaller hooks/state managers is recommended.
- CodeEditor uses a custom regex syntax highlighter — works for common patterns but not comprehensive.

---

## Phase 2: AI Integration

| Task | Status | Details |
|---|---|---|
| AI Provider abstraction layer (interface + registry) | ✅ | `src/ai/providers.ts` — `AiProvider` interface, `ProviderRegistry` singleton |
| Gemini provider implementation | ✅ | Uses `@google/genai` SDK with `systemInstruction` and `responseMimeType` support |
| OpenRouter provider implementation | ✅ | REST API via `fetch()`, supports free and paid models |
| AI model listing endpoint + frontend picker | ✅ | `/api/ai-models` returns registered providers + models; dropdown UI in header |
| Prompt-to-script generation | ✅ | `/api/generate-script` endpoint |
| Prompt-to-scene-config generation | ✅ | `/api/generate-from-prompt` endpoint |
| Script-to-scene-config generation | ✅ | `/api/generate-from-script` endpoint |
| Retry with validation feedback loop | ✅ | Up to 3 attempts, feeds Zod errors back to AI for self-correction |
| Soft cost awareness (API call counter + estimate) | ✅ | Badge in header shows call count and estimated cost |
| Provider/model selector passed through to API | ✅ | Selected provider and model sent in request bodies |

### Implementation Notes (Phase 2)
- `src/ai/providers.ts` is a complete abstraction layer; adding a new provider requires:
  1. Implement `AiProvider` interface
  2. Add models to `getModels()`
  3. Register in `initProviders()`
  4. Add env var check
  5. Add enum value to `AiProviderType`
- OpenRouter's `response_format: { type: "json_object" }` may not be supported by all models — this is a known fragility point.

---

## Phase 3: Project Persistence

| Task | Status | Details |
|---|---|---|
| Project CRUD API endpoints | ✅ | Create, read, update, delete in `server.ts` |
| ProjectManager React component | ✅ | Full UI for project management |
| Version history with auto-snapshots | ✅ | Up to 15 versions per project, triggered on config change during save |
| Render history tracking | ✅ | Renders persisted to project on SSE completion |
| Config rollback from version history | ✅ | One-click rollback in ProjectManager UI |
| Aspect ratio + resolution per project | ✅ | Stored per-project, used for export |

### Implementation Notes (Phase 3)
- Storage is a single `projects.json` file — no database, no concurrent write safety.
- Version snapshots store the entire config object (potentially large with many scenes).
- Render history URLs point to a hardcoded Google sample video — no real render output.

---

## Phase 4: Export / Rendering Pipeline

| Task | Status | Details |
|---|---|---|
| SSE-based simulated render log streaming | ✅ | `/api/render-logs` streams fake Puppeteer/FFmpeg progress |
| Export progress bar + live log display | ✅ | UI in compilation engine panel |
| Download button for "compiled" MP4 | ✅ | Links to placeholder sample video |
| Script export as .txt file | ✅ | Downloads scene descriptions as plain text |

### Implementation Notes (Phase 4)
- **CRITICAL:** The entire MP4 export pipeline is **simulated**. No actual video is rendered. Real implementation would require:
  - Puppeteer or Playwright for headless browser DOM capture
  - FFmpeg or similar for frame encoding
  - Or a library like Remotion for React-based video rendering
- The SSE endpoint is a simple `setTimeout` chain — not a real queue.

---

## Phase 5: Styling & Themes

| Task | Status | Details |
|---|---|---|
| Tailwind v4 configuration with custom theme tokens | ✅ | `@theme` in `index.css` defines surface, dark-bg, accent, border-subtle |
| dark_minimal theme (all components) | ✅ | Emerald accent, near-black backgrounds |
| cyberpunk theme (all components) | ✅ | Fuchsia/cyan gradients, purple tones |
| gruvbox theme (all components) | ✅ | Orange/yellow accents, warm browns |
| Google Fonts (Inter, JetBrains Mono, Space Grotesk) | ✅ | Imported in `index.css` |

---

## Phase 6: Documentation & Reference

| Task | Status | Details |
|---|---|---|
| TemplateSchemaSpec component | ✅ | Shows all 4 template JSON schemas with copy buttons |
| README.md | ✅ | Basic setup instructions + current working tasks |
| .env.example | ✅ | Documents all environment variables |
| This development log | ✅ | You are reading it now |
| System Reference Document (SRD.md) | ✅ | Full architectural documentation |

---

---

## Phase 7: V2.0 Flexible Slide System (Major Refactor)

| Task | Status | Details |
|---|---|---|
| Replace 4 rigid templates with composable element system | ✅ | New `SceneElement` discriminated union with 10 element types |
| Create element components (heading, text, code, list, callout, image, node, animated, divider, spacer) | ✅ | All in `src/components/elements/` |
| Build SlideRenderer | ✅ | Renders flexible slides with entry animations, transitions, and background |
| Ongoing animations within slides | ✅ | `AnimatedElement` with path/pulse/rotate/float/bounce/fade animations via Motion |
| Image prompt system (`prompt://` URLs) | ✅ | `extractImagePrompts()` scans config, `ImageUploadPrompt` modal collects files |
| Emoji support throughout | ✅ | Emojis work naturally in all text fields; `icon` field on list/callout/node elements |
| SceneFormEditor rewrite | ✅ | Full element editor with add/delete per-element-type editing |
| Backward compat with old template format | ✅ | `SceneRenderer` checks for `elements` array vs `template` string |
| Presets converted to new format | ✅ | Closures, Event Loop, QuickSort, **+2 new explainer presets** |
| Explain: How Banks Make Money | ✅ | 5-slide deep-dive with gradients, lists, callouts |
| Explain: How Money Moves Between Banks | ✅ | 5-slide with **animated 💰 moving between bank nodes** via waypoints |
| PROMPT_TEMPLATE.md rewritten | ✅ | Now documents all 10 element types with examples |
| SRD.md updated | ✅ | Full data model, architecture, and file map updated |
| TypeScript compiles clean | ✅ | `tsc --noEmit` passes with zero errors |

### New Preset Examples

#### 🏦 How Banks Make Money
- Interest rate spread explanation
- Fractional reserve banking multiplier
- Fee revenue streams
- Uses: headings, text, lists, callouts, gradients

#### 💸 How Money Moves Between Banks
- Animated diagram with Bank A → Clearing House → Bank B
- SWIFT network explanation
- Central bank settlement (Fedwire)
- Uses: **node elements** for positioned diagram, **animated element** with waypoints for moving 💰

## Open Tasks & Incomplete Work

These items are listed in the README as current working tasks:

### 🔶 AI Provider Abstraction — Further Work

| Task | Status | Details |
|---|---|---|
| Create AI provider abstraction layer | ✅ | Completed — `src/ai/providers.ts` |
| Add OpenRouter provider for multi-model access | ✅ | Completed — includes free tier models |
| Add model/provider dropdown UI to frontend | ✅ | Completed — on header bar |
| Update server.ts endpoints to use selected provider | ✅ | Completed — `provider` and `model` in request body |
| Update .env.example with new provider config | ✅ | Completed — docs for both providers |

All items from the README todo list are now implemented. The above table was the original working task list.

---

## Future Scope / Unstarted Work

### ⬜ Real Video Export
- Puppeteer/Playwright headless renderer
- FFmpeg frame stitching
- Audio track generation (TTS)
- Progress-tracking with actual render jobs

### ⬜ Audio / Voiceover
- TTS integration (ElevenLabs, Google Cloud TTS, or browser `SpeechSynthesis`)
- Audio synchronization with timeline
- Volume controls

### ⬜ Enhanced Templates
- Memory heap visualization template
- Network request waterfall template
- Data structure visualization (tree, graph, array)

### ⬜ Infrastructure
- Real database (SQLite, PostgreSQL)
- Authentication / multi-user support
- Cloud render job queue
- Test suite (Vitest, Playwright)
- App.tsx refactor into custom hooks or state management library

### ⬜ New AI Providers
- Anthropic Claude direct API
- Together AI
- Groq (for fast free inference)
- Custom endpoint provider

---

## Recently Completed Tasks (in order)

1. ✅ Built complete Zod validation schemas (`src/types.ts`)
2. ✅ Implemented 4 visual template components with 3 themes each
3. ✅ Built in-browser timeline player with playback controls
4. ✅ Created AI provider abstraction interface and registry
5. ✅ Implemented Gemini provider (`@google/genai` SDK)
6. ✅ Implemented OpenRouter provider (REST API)
7. ✅ Created provider/model selector dropdown in UI
8. ✅ Wired provider+model selection through all API calls
9. ✅ Added retry-with-feedback loop for AI generation failures
10. ✅ Built full project CRUD with version history and render tracking
11. ✅ Created simulated SSE render log pipeline
12. ✅ Added soft cost awareness counter
13. ✅ Configured Tailwind v4 with 3 complete themes
14. ✅ Added interactive SceneFormEditor for all 4 template types
15. ✅ Written SRD.md and DEVELOPMENT_LOG.md for AI continuity
