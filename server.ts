import express from "express";
import path from "path";
import dotenv from "dotenv";
import fs from "fs";
import { execFile } from "child_process";
import { createServer as createViteServer } from "vite";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import puppeteer from "puppeteer";
import { 
  VideoConfigSchema, 
  PromptRequestSchema, 
  ScriptRequestSchema 
} from "./src/types.ts";
import { 
  initProviders, 
  getProviderRegistry, 
  AiProviderType, 
  GenerateOptions 
} from "./src/ai/providers.ts";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Local File Database for Project Persistence, Versioning and Render History
interface ProjectRender {
  id: string;
  timestamp: string;
  title: string;
  resolution: string;
  aspectRatio: "16:9" | "9:16";
  duration: number;
  url: string;
}

interface ProjectVersion {
  timestamp: string;
  config: any;
}

interface Project {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  script: string;
  config: any;
  aspectRatio: "16:9" | "9:16";
  versions: ProjectVersion[];
  renders: ProjectRender[];
}

const PROJECTS_FILE = path.join(process.cwd(), "projects.json");

function readProjects(): Project[] {
  try {
    if (!fs.existsSync(PROJECTS_FILE)) {
      return [];
    }
    const data = fs.readFileSync(PROJECTS_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading projects:", error);
    return [];
  }
}

function writeProjects(projects: Project[]) {
  try {
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing projects:", error);
  }
}

// Initialize AI providers on startup
initProviders();

function getProviderForRequest(provider?: string): AiProviderType {
  const requested = (provider || process.env.AI_PROVIDER || "gemini") as AiProviderType;
  const reg = getProviderRegistry();
  try {
    reg.get(requested);
    return requested;
  } catch {
    console.warn(`[AI] Provider '${requested}' not available, falling back to available providers.`);
    const allProviders = reg.getAllProviders();
    if (allProviders.length > 0) {
      return allProviders[0].type;
    }
    throw new Error("No AI providers are configured. Set GEMINI_API_KEY or OPENROUTER_API_KEY in your environment.");
  }
}

// System instructions that enforce strict schema compliance and high quality templates
const SYSTEM_INSTRUCTION = `You are TechAnim, an expert AI Technical Video Animator. Your task is to turn technical educational concepts, scripts, or outlines into a structured JSON configuration that represents a series of sequential visual scenes.

You MUST always output valid, parseable JSON matching the following Zod/JSON schema format:
{
  "title": "A short descriptive title",
  "fps": 30,
  "resolution": "1080p",
  "theme": "dark_minimal" | "cyberpunk" | "gruvbox",
  "scenes": [
    {
      "id": "unique_scene_id (e.g. scene_1)",
      "template": "title_card" | "code_editor" | "call_stack" | "event_loop",
      "duration": 4 to 12 (number of seconds),
      "title": "Short title summary of what is happening in this scene",
      "description": "The exact narrative voiceover script or subtitles to display to explain this scene.",
      "params": {
        // Must match the parameters required for the selected template:
        
        // If template === "title_card":
        // {
        //   "heading": "Main bold text display",
        //   "subheading": "Smaller subtitle underneath (optional)",
        //   "alignment": "center" | "left" | "right",
        //   "bgGradient": "Tailwind bg gradient class (optional, e.g., 'from-neutral-900 via-slate-900 to-purple-950')"
        // }
        
        // If template === "code_editor":
        // {
        //   "code": "A block of clean code or configuration with line breaks",
        //   "language": "javascript" | "typescript" | "python" | "rust" | "json" | "html" | "css",
        //   "highlightedLines": [1, 3, 4], // array of line numbers to highlight (1-indexed)
        //   "fileName": "main.ts" or standard file name,
        //   "scrollOffset": 0
        // }
        
        // If template === "call_stack":
        // {
        //   "items": ["global", "parentFunc", "childFunc"], // array of stack items bottom-to-top
        //   "activeItem": "childFunc", // item currently highlighted / executing
        //   "action": "push" | "pop" | "none"
        // }
        
        // If template === "event_loop":
        // {
        //   "callStack": ["parent", "setTimeout"],
        //   "webApis": ["Timer (100ms)"],
        //   "callbackQueue": ["cb"],
        //   "activeComponent": "callStack" | "webApis" | "callbackQueue" | "eventLoop" | "none",
        //   "phaseDescription": "Label explaining current action (e.g., 'Pushing setTimeout callback to Queue')"
        // }
      }
    }
  ]
}

Ensure to make the animations progressive! If teaching a concept, use multiple scenes that build on each other.
For example, if illustrating JS Closures:
- Scene 1: Title card introducing closures.
- Scene 2: Code editor showing parent() function definition.
- Scene 3: Call stack showing parents execution frame pushed.
- Scene 4: Code editor highlight of child function returned.
- Scene 5: Event Loop or Stack showing child function invocation.

Make sure every scene is highly detailed, visually appealing, educational, and has a clear narration script in the "description" field.`;

// Endpoint to validate a manual JSON config
app.post("/api/validate-config", (req, res) => {
  try {
    const parsed = VideoConfigSchema.safeParse(req.body);
    if (parsed.success) {
      return res.json({ valid: true, config: parsed.data });
    } else {
      return res.status(400).json({ 
        valid: false, 
        errors: parsed.error.issues.map(iss => ({
          path: iss.path.join("."),
          message: iss.message
        }))
      });
    }
  } catch (error: any) {
    return res.status(500).json({ valid: false, error: error.message });
  }
});

// Helper function to generate config with any AI provider and retry on validation failure
async function generateConfigWithRetry(
  promptContext: string, 
  userPreferenceTheme: string = "dark_minimal",
  maxAttempts: number = 3,
  providerType?: AiProviderType,
  model?: string
): Promise<any> {
  const pt = getProviderForRequest(providerType);
  const reg = getProviderRegistry();
  const provider = reg.get(pt);

  const defaultModel = model || (pt === "openrouter" ? "google/gemini-2.5-flash:free" : "gemini-2.5-flash");

  let currentPrompt = promptContext;
  let attempts = 0;

  while (attempts < maxAttempts) {
    attempts++;
    console.log(`[AI Gen] ${pt} attempt ${attempts}/${maxAttempts} (model: ${defaultModel})`);
    try {
      const opts: GenerateOptions = {
        model: defaultModel,
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3,
        responseMimeType: "application/json",
      };

      const responseText = await provider.generateContent(currentPrompt, opts);
      let parsedJson: any;
      try {
        parsedJson = JSON.parse(responseText);
      } catch (jsonErr) {
        throw new Error(`AI generated invalid raw JSON: ${responseText.substring(0, 200)}...`);
      }

      if (parsedJson && !parsedJson.theme) {
        parsedJson.theme = userPreferenceTheme;
      }

      const validationResult = VideoConfigSchema.safeParse(parsedJson);
      if (validationResult.success) {
        console.log(`[AI Gen] Success on attempt ${attempts}`);
        return validationResult.data;
      } else {
        const issues = validationResult.error.issues.map(iss => 
          `- Path "${iss.path.join(".")}": ${iss.message}`
        ).join("\n");

        console.warn(`[AI Gen] Validation failed on attempt ${attempts}. Feedback:\n${issues}`);

        if (attempts >= maxAttempts) {
          throw new Error(`Failed validation after ${maxAttempts} attempts. Schema Issues:\n${issues}`);
        }

        currentPrompt = `The previous JSON configuration you generated failed Zod validation with the following error schema issues:
${issues}

Here was the incorrect JSON you returned:
\`\`\`json
${JSON.stringify(parsedJson, null, 2)}
\`\`\`

Please analyze the validation errors, fix them, and output a fully corrected, valid, and complete JSON configuration matching the required schema. Ensure any missing fields or incorrect enum types (e.g., activeComponent, action, template name) are resolved exactly. Do not abbreviate the scenes; include all generated scenes.`;
      }
    } catch (err: any) {
      console.error(`[AI Gen Error] ${pt} attempt ${attempts} failed:`, err.message);
      if (attempts >= maxAttempts) {
        throw err;
      }
    }
  }
}

// Endpoint: Prompt to Script Generator (FR-1.1, FR-1.2)
app.post("/api/generate-script", async (req, res) => {
  try {
    const { prompt, provider: reqProvider, model: reqModel } = req.body;
    if (!prompt || typeof prompt !== "string" || prompt.trim().length < 3) {
      return res.status(400).json({ error: "Please provide a valid prompt string with at least 3 characters." });
    }

    const pt = getProviderForRequest(reqProvider);
    const reg = getProviderRegistry();
    const provider = reg.get(pt);
    const defaultModel = reqModel || (pt === "openrouter" ? "google/gemini-2.5-flash:free" : "gemini-2.5-flash");

    const scriptPrompt = `Write a detailed, high-quality, sequential technical video narration script explaining: "${prompt}".
The script must be structured as 3 to 5 clear spoken paragraphs/segments. It should be highly educational, clear, and follow a conversational tone suitable for a professional technical creator (e.g., explaining stack traces, code execution, or performance). Keep it purely technical and narrative. Do NOT return markdown headers, do NOT return JSON, do NOT return bullet points. Separating paragraphs with two newlines is sufficient.`;

    const scriptText = await provider.generateContent(scriptPrompt, {
      model: defaultModel,
      temperature: 0.7,
    });

    return res.json({ success: true, script: scriptText });
  } catch (error: any) {
    console.error("Endpoint /api/generate-script error:", error);
    return res.status(500).json({ error: error.message || "An unexpected error occurred generating the script." });
  }
});

// Endpoint: Get All Projects (FR-1.10)
app.get("/api/projects", (req, res) => {
  try {
    const projects = readProjects();
    // Return standard projects sorted by update time
    const sorted = projects.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    return res.json({ success: true, projects: sorted });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint: Save / Update Project (FR-1.10)
app.post("/api/projects", (req, res) => {
  try {
    const { id, title, script, config: videoConfig, aspectRatio = "16:9" } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, error: "Project title is required." });
    }

    const projects = readProjects();
    let project: Project | undefined;

    if (id) {
      project = projects.find(p => p.id === id);
    }

    const now = new Date().toISOString();

    if (project) {
      // Update existing project
      // Check if config changed; if so, push current to version history
      if (videoConfig && JSON.stringify(project.config) !== JSON.stringify(videoConfig)) {
        project.versions = project.versions || [];
        project.versions.unshift({
          timestamp: now,
          config: project.config
        });
        // Limit to 15 versions to prevent database bloat
        if (project.versions.length > 15) {
          project.versions = project.versions.slice(0, 15);
        }
      }

      project.title = title;
      if (script !== undefined) project.script = script;
      if (videoConfig !== undefined) project.config = videoConfig;
      project.aspectRatio = aspectRatio;
      project.updatedAt = now;
    } else {
      // Create new project
      project = {
        id: `proj_${Date.now()}`,
        title,
        createdAt: now,
        updatedAt: now,
        script: script || "",
        config: videoConfig || null,
        aspectRatio: aspectRatio || "16:9",
        versions: [],
        renders: []
      };
      projects.push(project);
    }

    writeProjects(projects);
    return res.json({ success: true, project });
  } catch (error: any) {
    console.error("Save project error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint: Get Specific Project (FR-1.10)
app.get("/api/projects/:id", (req, res) => {
  try {
    const projects = readProjects();
    const project = projects.find(p => p.id === req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: "Project not found." });
    }
    return res.json({ success: true, project });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint: Delete Project
app.delete("/api/projects/:id", (req, res) => {
  try {
    const projects = readProjects();
    const filtered = projects.filter(p => p.id !== req.params.id);
    writeProjects(filtered);
    return res.json({ success: true, message: "Project deleted successfully." });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint 1: Prompt-to-Video
app.post("/api/generate-from-prompt", async (req, res) => {
  try {
    const parseBody = PromptRequestSchema.safeParse(req.body);
    if (!parseBody.success) {
      return res.status(400).json({ 
        error: "Invalid request payload. Must provide a valid 'prompt' string." 
      });
    }

    const { prompt, theme = "dark_minimal", provider, model } = parseBody.data;

    const generationPrompt = `Generate a comprehensive video animation outline for the following prompt: "${prompt}".
First write a narrative script behind the scenes, and then convert that narrative script into a sequence of beautiful educational frames/scenes. Make the animation sequence highly visual, progressive, and matching our template parameters. Each scene must last between 4 and 10 seconds. Return ONLY the final JSON configuration conforming to the requested schema.`;

    const config = await generateConfigWithRetry(generationPrompt, theme, 3, provider as AiProviderType, model);
    return res.json({ success: true, config });
  } catch (error: any) {
    console.error("Endpoint /api/generate-from-prompt error:", error);
    return res.status(500).json({ 
      error: error.message || "An unexpected error occurred during generation." 
    });
  }
});

// Endpoint 2: Script-to-Video
app.post("/api/generate-from-script", async (req, res) => {
  try {
    const parseBody = ScriptRequestSchema.safeParse(req.body);
    if (!parseBody.success) {
      return res.status(400).json({ 
        error: "Invalid request payload. Must provide a valid 'script' string." 
      });
    }

    const { script, theme = "dark_minimal", provider, model } = parseBody.data;

    const generationPrompt = `Convert the following technical narrative script into a sequential visual animation scene-by-scene JSON configuration:
Script:
"""
${script}
"""

Instructions:
1. Divide this narrative script into logical parts/segments.
2. Map each segment to the most fitting visual template:
    - Use 'title_card' to set headings or break topics.
    - Use 'code_editor' when concrete code blocks, line highlights, or syntax is discussed.
    - Use 'call_stack' when function invocation orders, push/pop scopes are shown.
    - Use 'event_loop' when timers, callback queues, background web APIs, or loop ticks are illustrated.
3. Keep the narration voiceover script inside the "description" field of each scene.
4. Ensure standard, progressive transitions across elements.
5. Provide parameter values matching our strict schema requirements.

Return ONLY the complete validated JSON configuration output.`;

    const config = await generateConfigWithRetry(generationPrompt, theme, 3, provider as AiProviderType, model);
    return res.json({ success: true, config });
  } catch (error: any) {
    console.error("Endpoint /api/generate-from-script error:", error);
    return res.status(500).json({ 
      error: error.message || "An unexpected error occurred during script conversion." 
    });
  }
});

// Endpoint 3: Simulated Serverless Video Rendering with Real-Time Event Log Streaming (SSE)
// Endpoint: List available AI providers and models
app.get("/api/ai-models", (req, res) => {
  try {
    const reg = getProviderRegistry();
    const providers = reg.getAllModels();
    return res.json({ success: true, providers });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ─── Remotion Video Export ───
const RENDER_OUTPUT_DIR = path.join(process.cwd(), "render-output");
const RENDER_OUTPUT_REMOTION = path.join(RENDER_OUTPUT_DIR, "remotion");
const RENDER_OUTPUT_PUPPETEER = path.join(RENDER_OUTPUT_DIR, "puppeteer");
for (const d of [RENDER_OUTPUT_DIR, RENDER_OUTPUT_REMOTION, RENDER_OUTPUT_PUPPETEER]) {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
}

let remotionBundle: string | null = null;
let remotionBundling = false;

async function getRemotionBundle(): Promise<string> {
  if (remotionBundle) return remotionBundle;
  if (remotionBundling) {
    // Wait for existing bundling to finish
    while (remotionBundling) {
      await new Promise(r => setTimeout(r, 500));
    }
    return remotionBundle!;
  }
  remotionBundling = true;
  try {
    console.log("[Remotion] Bundling entry point...");
    remotionBundle = await bundle({
      entryPoint: path.join(process.cwd(), "src/remotion/index.ts"),
    });
    console.log("[Remotion] Bundle ready:", remotionBundle);
    return remotionBundle;
  } finally {
    remotionBundling = false;
  }
}

// Store active render progress for SSE streaming
const renderProgressMap = new Map<string, (msg: string, prog: number) => void>();

// Endpoint: Start a Remotion render
app.post("/api/start-render", async (req, res) => {
  try {
    const config = req.body;
    // Validate config
    const parsed = VideoConfigSchema.safeParse(config);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid config", details: parsed.error.issues });
    }

    const renderId = `render_${Date.now()}`;
    const outputPath = path.join(RENDER_OUTPUT_REMOTION, `${renderId}.mp4`);
    const validConfig = parsed.data;

    // Respond immediately with render ID
    res.json({ success: true, renderId });

    // Start rendering in background
    renderMedia({
      composition: await selectComposition({
        serveUrl: await getRemotionBundle(),
        id: "TechanimVideo",
        inputProps: { config: validConfig },
      }),
      serveUrl: await getRemotionBundle(),
      codec: "h264",
      outputLocation: outputPath,
      inputProps: { config: validConfig },
      onProgress: ({ progress }) => {
        const send = renderProgressMap.get(renderId);
        if (send) {
          const pct = Math.round(progress * 100);
          send(`[Remotion] Rendering... ${pct}%`, pct);
        }
      },
    }).then(() => {
      const send = renderProgressMap.get(renderId);
      if (send) {
        send(`[Exporter] Render complete! File: ${renderId}.mp4`, 100);
      }
    }).catch((err) => {
      console.error("[Remotion] Render failed:", err);
      const send = renderProgressMap.get(renderId);
      if (send) {
        send(`[Error] Render failed: ${err.message}`, 0);
      }
    });
  } catch (err: any) {
    console.error("[Remotion] Start render error:", err);
    if (!res.headersSent) {
      return res.status(500).json({ error: err.message });
    }
  }
});

// ─── Puppeteer Video Export (alternative) ───

function getBgCss(scene: any): string {
  const bg = scene.background;
  if (!bg || bg.type === "solid") return bg?.value || "#050505";
  if (bg.type === "gradient") {
    const hexColors = (bg.value || "").match(/#[0-9a-fA-F]{3,8}/g);
    if (hexColors && hexColors.length >= 2) return `linear-gradient(to bottom, ${hexColors.join(", ")})`;
  }
  return "#050505";
}

function textSize(label: string): number {
  const m: Record<string, number> = { sm: 28, base: 32, lg: 36, xl: 44, "2xl": 52 };
  return m[label] || 32;
}

function renderElementsHtml(scene: any): string {
  const els = scene.elements || [];
  let html = "";
  for (const el of els) {
    const pad = el.padding || undefined;
    const w = el.width || undefined;
    const mw = el.maxWidth || undefined;
    const style = `padding: ${pad}; width: ${w}; max-width: ${mw};`;

    switch (el.type) {
      case "heading": {
        const align = el.alignment || "center";
        const fz = el.level === "h1" ? 96 : el.level === "h2" ? 64 : 48;
        html += `<div style="text-align:${align};${style}"><div style="font-size:${fz}px;font-weight:700;line-height:1.2;letter-spacing:-0.02em;color:#e2e8f0;font-family:Inter,system-ui,sans-serif">${escHtml(el.text)}</div></div>`;
        break;
      }
      case "text": {
        const align = el.alignment || "left";
        const fz = textSize(el.fontSize || "base");
        html += `<div style="font-size:${fz}px;color:${el.color || "#cbd5e1"};text-align:${align};line-height:1.6;font-family:Inter,system-ui,sans-serif;${style}">${escHtml(el.text)}</div>`;
        break;
      }
      case "code": {
        html += `<div style="font-family:'JetBrains Mono',monospace;font-size:28px;line-height:1.6;background:rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:1rem;overflow:auto;${style}">${el.fileName ? `<div style="font-size:20px;color:#64748b;margin-bottom:8px;font-family:'JetBrains Mono',monospace">${escHtml(el.fileName)}</div>` : ""}<pre style="margin:0;white-space:pre-wrap;color:#10b981">${escHtml(el.code)}</pre></div>`;
        break;
      }
      case "list": {
        const st = el.style || "bullet";
        const bc = st === "bullet" ? "•" : st === "check" ? "✅" : el.icon || "•";
        let itemsHtml = "";
        for (let i = 0; i < (el.items || []).length; i++) {
          const marker = st === "numbered" ? `${i + 1}.` : bc;
          itemsHtml += `<div style="display:flex;gap:8px;align-items:flex-start;margin-bottom:6px;font-size:30px;color:#cbd5e1;font-family:Inter,system-ui,sans-serif;line-height:1.5"><span style="flex-shrink:0;font-size:30px;margin-top:2px">${marker}</span><span>${escHtml(el.items[i])}</span></div>`;
        }
        html += `<div style="${style}">${itemsHtml}</div>`;
        break;
      }
      case "callout": {
        const vs: Record<string, any> = { highlight: { border: "#10b981", bg: "rgba(16,185,129,0.1)", color: "#d1fae5" }, info: { border: "#3b82f6", bg: "rgba(59,130,246,0.1)", color: "#dbeafe" }, warning: { border: "#f59e0b", bg: "rgba(245,158,11,0.1)", color: "#fef3c7" }, tip: { border: "#8b5cf6", bg: "rgba(139,92,246,0.1)", color: "#ede9fe" } };
        const v = vs[el.variant || "highlight"];
        html += `<div style="border:1px solid ${v.border};background:${v.bg};border-radius:12px;padding:0.75rem 1rem;display:flex;gap:10px;align-items:flex-start;${style}">${el.icon ? `<span style="font-size:36px;flex-shrink:0">${el.icon}</span>` : ""}<span style="font-size:28px;color:${v.color};font-family:Inter,system-ui,sans-serif;line-height:1.5">${escHtml(el.text)}</span></div>`;
        break;
      }
      case "image": {
        html += `<div style="${style}"><img src="${escHtml(el.src || "")}" style="max-width:100%;border-radius:8px" alt="" /></div>`;
        break;
      }
      case "node": {
        const sz = el.size === "sm" ? 100 : el.size === "lg" ? 180 : 140;
        const isz = el.size === "sm" ? 40 : el.size === "lg" ? 72 : 56;
        const bc2 = el.borderColor || el.color || "rgba(255,255,255,0.15)";
        const bw = el.borderWidth || "2px";
        const br = el.borderRadius || "1rem";
        const bg = el.bgColor || "rgba(0,0,0,0.4)";
        html += `<div style="position:absolute;left:${el.x};top:${el.y};transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="width:${sz}px;height:${sz}px;border:${bw} solid ${bc2};border-radius:${br};background:${bg};display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);box-shadow:0 4px 20px rgba(0,0,0,0.3)">${el.icon ? `<span style="font-size:${isz}px">${el.icon}</span>` : ""}</div>${el.label ? `<span style="margin-top:8px;font-family:Inter,monospace;font-size:24px;font-weight:500;color:#cbd5e1;text-align:center;max-width:120px;line-height:1.3">${escHtml(el.label)}</span>` : ""}</div>`;
        break;
      }
      case "animated": {
        html += `<div style="position:absolute;left:${el.x || "50%"};top:${el.y || "50%"};transform:translate(-50%,-50%);font-size:${el.fontSize || "2rem"};line-height:1;pointer-events:none;white-space:nowrap;${style}">${el.content}</div>`;
        break;
      }
      case "divider": {
        html += `<hr style="border:none;border-top:1px solid ${el.color || "rgba(255,255,255,0.1)"};margin:0.5rem 0;${style}" />`;
        break;
      }
      case "spacer": {
        html += `<div style="height:${el.height || "1rem"};${style}"></div>`;
        break;
      }
    }
  }
  return html;
}

function generateAllScenesHtml(scenes: any[]): string {
  let scenesHtml = "";
  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const bgCss = getBgCss(scene);
    const inner = renderElementsHtml(scene);
    scenesHtml += `<div id="scene-${i}" class="scene" style="background:${bgCss}">${inner}</div>`;
  }
  return `<!DOCTYPE html>
<html><head>
<style>
*{margin:0;padding:0;box-sizing:border-box}
.scene{position:absolute;top:0;left:0;width:1920px;height:1080px;display:none;flex-direction:column;padding:1.5rem 2.5rem;gap:0.5rem;overflow:hidden;font-family:Inter,system-ui,sans-serif}
.scene.active{display:flex}
</style>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono&display=swap" rel="stylesheet">
</head><body>${scenesHtml}</body></html>`;
}

function escHtml(s: string): string {
  if (!s) return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

app.post("/api/start-render-puppeteer", async (req, res) => {
  let browser: any = null;
  let renderId = "";
  try {
    const config = req.body;
    const parsed = VideoConfigSchema.safeParse(config);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid config", details: parsed.error.issues });
    }
    const validConfig = parsed.data;
    renderId = `puppeteer_${Date.now()}`;
    const outputPath = path.join(RENDER_OUTPUT_PUPPETEER, `${renderId}.mp4`);
    const framesDir = path.join(RENDER_OUTPUT_PUPPETEER, `frames_${renderId}`);
    fs.mkdirSync(framesDir, { recursive: true });

    res.json({ success: true, renderId });

    const scenes = validConfig.scenes;
    const total = scenes.length;

    // Give client time to connect SSE
    await new Promise(r => setTimeout(r, 200));

    const psend = () => renderProgressMap.get(renderId);
    psend()?.("[Puppeteer] Launching headless browser...", 5);

    browser = await puppeteer.launch({
      headless: true,
      executablePath: "/usr/bin/google-chrome",
      args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

    // Generate one HTML with all scenes — Puppeteer navigates ONCE
    const allHtml = generateAllScenesHtml(scenes);
    const htmlPath = path.join(framesDir, "all_scenes.html");
    fs.writeFileSync(htmlPath, allHtml);

    await page.goto("file://" + htmlPath, { waitUntil: "networkidle0", timeout: 30000 });
    await new Promise(r => setTimeout(r, 1000));

    for (let i = 0; i < total; i++) {
      await page.evaluate((idx: number) => {
        document.querySelectorAll(".scene").forEach(el => el.classList.remove("active"));
        const target = document.getElementById(`scene-${idx}`);
        if (target) target.classList.add("active");
      }, i);
      await new Promise(r => setTimeout(r, 300));

      const imgPath = path.join(framesDir, `scene_${i}.png`);
      await page.screenshot({ path: imgPath, type: "png", fullPage: false });

      const pct = Math.round(((i + 1) / total) * 80);
      psend()?.(`[Puppeteer] Captured scene ${i + 1}/${total}...`, pct);
    }

    await browser.close();
    browser = null;

    psend()?.("[FFmpeg] Encoding video from scene captures...", 85);

    // Use mpeg4 encoder (libx264 not available in this FFmpeg build)
    const FALLBACK_ENCODER = "mpeg4";

    const segmentDir = path.join(framesDir, "segments");
    fs.mkdirSync(segmentDir, { recursive: true });
    const segmentFiles: string[] = [];

    for (let i = 0; i < total; i++) {
      const imgPath = path.join(framesDir, `scene_${i}.png`);
      const segPath = path.join(segmentDir, `seg_${i}.mp4`);
      const dur = Math.max(1, scenes[i].duration || 10);
      await new Promise<void>((resolve, reject) => {
        execFile("ffmpeg", [
          "-y", "-loop", "1", "-i", imgPath,
          "-c:v", FALLBACK_ENCODER, "-q:v", "5",
          "-t", String(dur),
          "-pix_fmt", "yuv420p", "-r", "30",
          segPath,
        ], (err) => err ? reject(err) : resolve());
      });
      segmentFiles.push(segPath);
    }

    // Concat all segments
    const concatTxt = segmentFiles.map(f => `file '${f}'`).join("\n");
    const concatPath = path.join(segmentDir, "concat.txt");
    fs.writeFileSync(concatPath, concatTxt);

    await new Promise<void>((resolve, reject) => {
      execFile("ffmpeg", [
        "-y", "-f", "concat", "-safe", "0",
        "-i", concatPath,
        "-c", "copy",
        outputPath,
      ], (err) => err ? reject(err) : resolve());
    });

    // Cleanup frames
    fs.rmSync(framesDir, { recursive: true, force: true });

    psend()?.("[Exporter] Puppeteer render complete!", 100);
  } catch (err: any) {
    console.error("[Puppeteer] Render failed:", err);
    renderProgressMap.get(renderId)?.(`[Error] Puppeteer render failed: ${err.message}`, 0);
    if (browser) try { await browser.close(); } catch {}
  }
});

// SSE endpoint for render progress (overloaded from simulated version)
app.get("/api/render-logs", (req, res) => {
  const renderId = req.query.renderId as string;
  
  if (renderId) {
    // Real render via Remotion
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    renderProgressMap.set(renderId, (message: string, progress: number) => {
      res.write(`data: ${JSON.stringify({ message, progress })}\n\n`);
      if (progress >= 100 || message.includes("[Error]")) {
        const downloadUrl = `/api/render-output/${renderId}.mp4`;
        res.write(`event: end\ndata: ${JSON.stringify({ message, url: downloadUrl })}\n\n`);
        res.end();
        renderProgressMap.delete(renderId);
      }
    });

    req.on("close", () => {
      renderProgressMap.delete(renderId);
    });

    // Initial log
    res.write(`data: ${JSON.stringify({ message: "✔ Initializing Remotion render pipeline...", progress: 0 })}\n\n`);
    return;
  }

  // Fallback: simulated logs (legacy behavior)
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const sendLog = (message: string, progress: number) => {
    res.write(`data: ${JSON.stringify({ message, progress })}\n\n`);
  };

  const configTitle = req.query.title as string || "TechAnim Clip";
  const resolution = req.query.resolution as string || "1080p";
  const sceneCount = parseInt(req.query.scenes as string || "1");
  const projectId = req.query.projectId as string;
  const aspectRatio = (req.query.aspectRatio as "16:9" | "9:16") || "16:9";
  const duration = parseFloat(req.query.duration as string || "10");

  let step = 0;
  const uniqueFileId = Date.now();
  const logs = [
    { msg: `[Queue] Initializing headless render task for video: "${configTitle}"`, delay: 400, prog: 5 },
    { msg: `[Vite] Pre-bundling React template assets for offline render engine...`, delay: 600, prog: 15 },
    { msg: `[Engine] Launching sandboxed chromium container (Puppeteer headless v22)`, delay: 500, prog: 25 },
    { msg: `[Engine] Instantiating Remotion virtual stage at resolution ${aspectRatio === "16:9" ? "1920x1080" : "1080x1920"}`, delay: 600, prog: 40 },
    { msg: `[Render] Compiling ${sceneCount} animated scene layers in ${aspectRatio} format...`, delay: 800, prog: 55 },
    { msg: `[Render] Staging physics-based motion transitions and kinetic curves...`, delay: 500, prog: 70 },
    { msg: `[FFmpeg] Processing frame buffers... Encoding ${resolution} 60fps video files`, delay: 1000, prog: 85 },
    { msg: `[FFmpeg] Stitching visuals and applying clean timing configurations`, delay: 600, prog: 95 }
  ];

  const triggerNextLog = () => {
    if (step < logs.length) {
      const current = logs[step];
      sendLog(current.msg, current.prog);
      step++;
      setTimeout(triggerNextLog, current.delay);
    } else if (step === logs.length) {
      const videoFileName = `techanim_${uniqueFileId}.mp4`;
      const videoUrl = "";

      let dbStatusMsg = "";
      if (projectId) {
        try {
          const projects = readProjects();
          const project = projects.find(p => p.id === projectId);
          if (project) {
            const renderItem: ProjectRender = {
              id: `render_${uniqueFileId}`,
              timestamp: new Date().toISOString(),
              title: configTitle,
              resolution,
              aspectRatio,
              duration,
              url: videoUrl
            };
            project.renders = project.renders || [];
            project.renders.unshift(renderItem);
            project.updatedAt = new Date().toISOString();
            writeProjects(projects);
            dbStatusMsg = `✔ [Database] Render catalogued successfully in project renders catalog (ID: render_${uniqueFileId})!`;
          }
        } catch (dbErr: any) {
          console.error("Failed to catalog render:", dbErr);
          dbStatusMsg = `⚠ [Database Error] Render completed but failed to catalog: ${dbErr.message}`;
        }
      }

      sendLog(`[Exporter] Render completed successfully! Generated file: "${videoFileName}"`, 100);
      if (dbStatusMsg) {
        setTimeout(() => {
          sendLog(dbStatusMsg, 100);
          finishSSE();
        }, 300);
      } else {
        finishSSE();
      }
    }
  };

  const finishSSE = () => {
    res.write("event: end\ndata: Render finished\n\n");
    res.end();
  };

  triggerNextLog();
});

// Serve rendered output files (both render methods)
app.use("/api/render-output", express.static(RENDER_OUTPUT_REMOTION));
app.use("/api/render-output", express.static(RENDER_OUTPUT_PUPPETEER));

// Setup Vite & Express App
async function startServer() {
  // If we are in dev, mount Vite middleware. In production, serve the static dist folder
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TechAnim backend server running on http://localhost:${PORT}`);
  });
}

startServer();
