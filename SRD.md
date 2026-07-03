# TechAnim — System Reference Document (SRD)

> **Project:** TechAnim — Programmatic Animated Explainer Video Creator  
> **Version:** 2.0 (Flexible Slide System)  
> **Stack:** React 19 + TypeScript (Frontend) · Express.js + Vite (Backend) · TailwindCSS v4 (Styling)  
> **Key Libraries:** Zod (validation), Motion (animations), Lucide (icons), @google/genai (Gemini AI), OpenRouter API  

---

## 1. Product Overview

TechAnim is a **prompt-to-animated-video pipeline** for explainer content. It turns any topic into a **flexible slide-based animated presentation** with composable elements (text, code, diagrams, images, animated icons), previewed in-browser and "compiled" into an MP4 video. No longer limited to programming concepts — works for finance, science, business, and any educational topic.

**Core Workflow:**
```
User Prompt → AI Script Draft → AI Scene Config → In-Browser Preview → MP4 Export
```

---

## 2. Architecture

### 2.1 High-Level System Map

```
┌─────────────────────────────────────────────────────┐
│                   Browser (React SPA)               │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │ Prompt/  │→│ Script   │→│ Scene Config      │  │
│  │ Script UI│  │ Editor   │  │ Editor + Preview  │  │
│  └──────────┘  └──────────┘  └──────────────────┘  │
│        │             │               │              │
│        ▼             ▼               ▼              │
│  ┌────────────────────────────────────────────────┐ │
│  │           HTTP REST API Calls                  │ │
│  └────────────────────┬───────────────────────────┘ │
└───────────────────────┼─────────────────────────────┘
                        │
┌───────────────────────┼─────────────────────────────┐
│           Express.js Server (server.ts)             │
│  ┌──────────────────────────────────────────────┐  │
│  │  /api/generate-script       → AI Script Gen  │  │
│  │  /api/generate-from-prompt  → AI Scene Gen   │  │
│  │  /api/generate-from-script  → AI Scene Gen   │  │
│  │  /api/validate-config       → Zod Validation │  │
│  │  /api/projects/*            → CRUD Projects  │  │
│  │  /api/render-logs           → SSE MP4 Stream │  │
│  │  /api/ai-models             → Provider List  │  │
│  └──────────────────────────────────────────────┘  │
│                         │                           │
│  ┌──────────────────────────────────────────────┐  │
│  │  AI Provider Abstraction (src/ai/providers.ts)│  │
│  │  ├─ GeminiProvider   (Google GenAI SDK)      │  │
│  │  └─ OpenRouterProvider (REST API)            │  │
│  └──────────────────────────────────────────────┘  │
│                         │                           │
│  ┌──────────────────────────────────────────────┐  │
│  │  File DB: projects.json (local persistence)  │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

### 2.2 Rendering Pipeline

```
AI Config (JSON) → SceneRenderer → Template Component → DOM (preview)
                                                          │
                   MP4 Export (simulated via SSE logs) ←──┘
```

**CRITICAL ARCHITECTURAL DECISION:** The current "MP4 Export" is **simulated** — it does not actually render video. The SSE endpoint (`/api/render-logs`) streams fictional log messages about Puppeteer/FFmpeg stages and returns a sample placeholder video URL. Real video rendering infrastructure is **future scope**.

---

## 3. Data Model (Zod Schemas)

### 3.1 Global Video Configuration (`VideoConfig`)
```typescript
{
  title: string;           // "Untitled Animation"
  fps: number;             // 30 (default)
  resolution: "1080p" | "720p";  // "1080p" (default)
  theme: "dark_minimal" | "cyberpunk" | "gruvbox";  // "dark_minimal" (default)
  scenes: Scene[];         // min 1 scene (flexible slide format)
}
```

### 3.2 Scene (Flexible Slide)
```typescript
{
  id: string;              // unique identifier, e.g. "scene_1"
  title: string;           // short scene summary
  description?: string;    // voiceover/narration script
  duration: number;        // 1-60 seconds (default 6)
  transition: "fade" | "slide_left" | "slide_right" | "slide_up" | "slide_down" | "zoom_in" | "zoom_out" | "none";
  background: { type: "solid" | "gradient", value: string };
  elements: SceneElement[];  // composable visual elements
}
```

### 3.3 Element Types

| Element | Purpose | Key Fields |
|---|---|---|
| `heading` | Large title text | `text`, `level` (h1-h3), `alignment`, `gradient?` |
| `text` | Body paragraph | `text`, `fontSize`, `alignment`, `color?` |
| `code` | Syntax-highlighted code | `code`, `language`, `highlightedLines[]`, `fileName?` |
| `list` | Bullet/numbered/checklist | `items[]`, `style`, `icon?` (emoji for icon style) |
| `callout` | Highlighted info box | `text`, `variant` (info/warning/highlight/tip), `icon?` |
| `image` | Image with upload prompt | `src` (URL or `prompt://`), `width?`, `height?`, `rounded` |
| `node` | Positioned diagram node | `label`, `icon?`, `x`, `y`, `size`, `pulse?` |
| `animated` | Moving element (persistent animation) | `content`, `x`, `y`, `fontSize`, `animations[]` |
| `divider` | Visual separator | `style` (line/dots/gradient) |
| `spacer` | Vertical spacing | `height` |

### 3.4 Element Animation System

Each animated element can have one or more ongoing animations:

```typescript
{
  type: "move" | "pulse" | "rotate" | "float" | "bounce" | "fade";
  duration: number;    // seconds per cycle
  repeat: "infinite" | number;
  waypoints?: [{ x, y }];  // for move animations along a path
  ease: "easeInOut" | "linear" | "easeOut";
}
```

### 3.5 Image Prompt System

Images with `src` starting with `prompt://` are flagged as user-supplied. On config load, `extractImagePrompts()` scans all scenes and collects them into a list. The `ImageUploadPrompt` modal displays each required image with a file uploader, and the resolved data URLs are passed to `SceneRenderer` as `resolvedImages`.

---

## 4. Component Hierarchy (React)

```
App.tsx
├── SceneRenderer → SlideRenderer (dispatches to element components)
│   └── elements/
│       ├── HeadingElement    — Animated heading with gradient support
│       ├── TextElement       — Body paragraph text
│       ├── CodeElement       — Syntax-highlighted code with line highlights
│       ├── ListElement       — Bullet/numbered/check/icon lists
│       ├── CalloutElement    — Info/warning/highlight/tip boxes
│       ├── ImageElement      — Image with placeholder for prompt:// src
│       ├── NodeElement       — Positioned diagram node (absolute positioned)
│       ├── AnimatedElement   — Continuously animating element (path, pulse, etc.)
│       ├── DividerElement    — Visual separator
│       └── SpacerElement     — Vertical spacing
├── ImageUploadPrompt         — Modal dialog that collects prompt:// image uploads
├── TemplateSchemaSpec        — JSON schema reference panel (documentation)
├── ProjectManager            — CRUD for projects, render history, version rollbacks
└── SceneFormEditor           — Interactive form to edit scene elements
```

**CRITICAL ARCHITECTURAL DECISION (Legacy):** Old template system (TitleCard, CodeEditor, CallStack, EventLoop) kept in `SceneRenderer.tsx` for backward compatibility. New scenes use the `elements` array format rendered by `SlideRenderer`.

**CRITICAL ARCHITECTURAL DECISION:** All visual elements are **React components with Motion animations** rendered directly in the browser DOM. There is no Canvas/WebGL/Video compositing layer. The "video" is a DOM-based preview. True video encoding would require Puppeteer-to-FFmpeg server-side rendering.

---

## 5. AI Provider System

### 5.1 Architecture (Abstraction Layer)

Defined in `src/ai/providers.ts`:

```
AiProvider (interface)
├── GeminiProvider    — uses @google/genai SDK
└── OpenRouterProvider — uses fetch() to openrouter.ai/api/v1
```

**ProviderRegistry** (singleton):
- Registered on server startup via `initProviders()`
- Checks environment variables: `GEMINI_API_KEY`, `OPENROUTER_API_KEY`
- Provides `get()`, `getAllProviders()`, `getAllModels()`

### 5.2 Provider Interface
```typescript
interface AiProvider {
  readonly type: AiProviderType;  // "gemini" | "openrouter"
  readonly name: string;
  getModels(): ModelInfo[];
  generateContent(prompt: string, options: GenerateOptions): Promise<string>;
}
```

### 5.3 Key Design Decisions
- Provider selection flows from **frontend dropdown → request body → server `getProviderForRequest()`** with `AI_PROVIDER` env var fallback.
- Server-side retry logic (up to 3 attempts) with validation feedback loop — if AI output fails Zod validation, the error messages are fed back to the AI for correction.
- `responseMimeType: "application/json"` is requested from Gemini; OpenRouter uses `response_format: { type: "json_object" }`.

---

## 6. API Endpoints

| Method | Path | Purpose | Request Body / Query |
|---|---|---|---|
| POST | `/api/generate-script` | Draft narrative script from prompt | `{ prompt, provider?, model? }` |
| POST | `/api/generate-from-prompt` | Generate full scene config from prompt | `{ prompt, theme?, provider?, model? }` |
| POST | `/api/generate-from-script` | Generate scene config from script | `{ script, theme?, provider?, model? }` |
| POST | `/api/validate-config` | Validate JSON against Zod schema | Body is raw `VideoConfig` |
| GET | `/api/projects` | List all projects | — |
| POST | `/api/projects` | Create/update a project | `{ id?, title, script?, config?, aspectRatio? }` |
| GET | `/api/projects/:id` | Get single project | — |
| DELETE | `/api/projects/:id` | Delete a project | — |
| GET | `/api/render-logs` | SSE stream of fake render logs | `?title=&resolution=&scenes=&projectId=&aspectRatio=&duration=` |
| GET | `/api/ai-models` | List available providers + models | — |

---

## 7. Project Persistence System

- **Storage:** `projects.json` in project root directory.
- **Interface:** `ProjectManager` component in the frontend.
- **Features:**
  - Create, save, delete projects
  - Automatic version history (up to 15 snapshots per project) — created when config changes on save
  - Render history tracking — render completion persists a `ProjectRender` entry
  - Rollback to any previous config version
- **Schema:**
```typescript
{
  id, title, createdAt, updatedAt, script, config, aspectRatio,
  versions: [{ timestamp, config }],
  renders: [{ id, timestamp, title, resolution, aspectRatio, duration, url }]
}
```

---

## 8. Theme System

Three themes defined in Tailwind and per-component switch statements:

### `dark_minimal` (default)
- Background: `#050505` / `#0D0D0D`
- Accent: `#10B981` (emerald)
- Borders: `rgba(255,255,255,0.08)`

### `cyberpunk`
- Background: deep purple/indigo
- Accent: fuchsia → cyan gradients
- Stack frames: neon purple with cyan borders

### `gruvbox`
- Background: warm dark browns (`#282828`, `#1d2021`)
- Accent: orange (`#fe8019`), yellow (`#fabd2f`)
- Text: soft cream (`#ebdbb2`)

---

## 9. Build & Deployment

- **Dev:** `npm run dev` → `tsx server.ts` (Vite middleware + Express)
- **Build:** `npm run build` → Vite builds frontend to `dist/`, esbuild bundles server to `dist/server.cjs`
- **Production:** `npm start` → `node dist/server.cjs`
- **Lint:** `npm run lint` → `tsc --noEmit`
- **Env:** `GEMINI_API_KEY` (required for Gemini), `OPENROUTER_API_KEY` (optional), `AI_PROVIDER` (optional, default "gemini")

---

## 10. Critical Architectural Decisions & Technical Debt

| Issue | Description |
|---|---|
| **Simulated MP4 Export** | `/api/render-logs` is a fake pipeline. No actual Puppeteer/FFmpeg/Remotion integration. Returns placeholder sample video. |
| **No Audio/Voiceover** | Audio generation (TTS) is explicitly marked as "V2 Scope". No WebAudio or TTS integration. |
| **DOM-Based "Video"** | Preview is DOM elements animated with Motion. Not a true video compositor. Frame-accurate rendering requires headless browser screenshot → ffmpeg pipeline. |
| **Single-File Database** | `projects.json` is not a real database. No concurrent access safety, no migrations, no indexing. Suitable only for single-user/small-scale use. |
| **No Authentication** | No auth layer. All endpoints are public. Designed for local/studio deployment. |
| **OpenRouter JSON Mode** | OpenRouter provider requests `response_format: { type: "json_object" }` which may cause issues if the model doesn't support it. Some models may fail or produce empty responses. |
| **CSS-in-TSX** | All component styling is inline Tailwind classes. The `@theme` directive in `index.css` defines the design token palette. Component-specific theme switching uses JavaScript switch statements rather than CSS variables. |
| **No Unit Tests** | No test framework or test files present. |
| **Syntax Highlighter** | `CodeElement.tsx` uses a custom regex-based highlighter rather than a proper parser (e.g., Shiki, Prism). May produce incorrect highlighting on edge cases. |
| **Flexible Element System** | V2.0 replaces rigid templates with composable elements. Each element type has dedicated component. Layout is stacked vertically by default; absolute positioning only for `node` and `animated` types. Advanced layouts (grid, side-by-side) would require future expansion. |
| **Image Upload System** | Images with `prompt://` URLs trigger a modal on config load. Images are stored as data URLs in memory only — not persisted to server. Reloading the page loses uploaded images. |
| **Animated Element Position Tracking** | Animated elements use Motion's `animate` with waypoints. Complex path animations may not perfectly loop. Position is relative to the slide container (percentage-based). |

---

## 11. File Map

```
techanim/
├── server.ts                        # Express server + all API endpoints
├── vite.config.ts                   # Vite config (React + Tailwind plugins)
├── tsconfig.json                    # TypeScript config (ES2022, React JSX)
├── package.json                     # Dependencies & scripts
├── index.html                       # SPA entry point
├── metadata.json                    # AI Studio metadata
├── .env.example                     # Environment variable template
├── projects.json                    # Local database (auto-created)
├── assets/.aistudio/                # AI Studio assets
├── dist/                            # Build output
├── src/
│   ├── main.tsx                     # React DOM entry
│   ├── index.css                    # Global styles + Tailwind theme tokens
│   ├── App.tsx                      # Main application component (~1437 lines)
│   ├── types.ts                     # Zod schemas + TypeScript types
│   ├── presets.ts                   # Built-in example configurations
│   ├── ai/
│   │   └── providers.ts             # AI provider abstraction (Gemini + OpenRouter)
│   └── components/
│       ├── SceneRenderer.tsx        # Dispatcher (new → SlideRenderer, legacy → template switch)
│       ├── SlideRenderer.tsx         # Flexible slide renderer with composable elements
│       ├── ImageUploadPrompt.tsx     # Modal for prompt:// image uploads
│       ├── SceneFormEditor.tsx       # Interactive element-based scene editor
│       ├── TemplateSchemaSpec.tsx    # JSON schema documentation panel
│       ├── ProjectManager.tsx        # Project CRUD + version/renders history
│       ├── TitleCard.tsx             # Legacy template (kept for backward compat)
│       ├── CodeEditor.tsx            # Legacy template (kept for backward compat)
│       ├── CallStack.tsx             # Legacy template (kept for backward compat)
│       ├── EventLoop.tsx             # Legacy template (kept for backward compat)
│       └── elements/
│           ├── HeadingElement.tsx    # Animated heading with gradient support
│           ├── TextElement.tsx       # Body paragraph text
│           ├── CodeElement.tsx       # Syntax-highlighted code
│           ├── ListElement.tsx       # Bullet/numbered/check/icon lists
│           ├── CalloutElement.tsx    # Info/warning/highlight/tip boxes
│           ├── ImageElement.tsx      # Image with prompt:// placeholder
│           ├── NodeElement.tsx       # Positioned diagram node
│           ├── AnimatedElement.tsx   # Persistently animating element
│           ├── DividerElement.tsx    # Visual separator
│           └── SpacerElement.tsx     # Vertical spacing
```
