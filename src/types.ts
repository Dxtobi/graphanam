import { z } from "zod";

// ─── AI Provider types (unchanged) ───
export const AiProviderSchema = z.enum(["gemini", "openrouter"]);
export type AiProviderType = z.infer<typeof AiProviderSchema>;
export const AiModelSchema = z.string();

// ─── Old template names (kept for backward compat reference) ───
export const LegacyTemplateTypeSchema = z.enum([
  "title_card", "code_editor", "call_stack", "event_loop",
]);

// ─── Scene transition types ───
export const TransitionTypeSchema = z.enum([
  "fade", "slide_left", "slide_right", "slide_up", "slide_down",
  "zoom_in", "zoom_out", "none",
]);
export type TransitionType = z.infer<typeof TransitionTypeSchema>;

// ─── Background ───
export const BackgroundSchema = z.object({
  type: z.enum(["solid", "gradient"]).default("solid"),
  value: z.string().default("#050505"),
});
export type Background = z.infer<typeof BackgroundSchema>;

// ─── Element animations ───
export const ElementAnimationSchema = z.object({
  type: z.enum(["move", "pulse", "rotate", "float", "bounce", "fade"]),
  fromX: z.union([z.string(), z.number()]).optional(),
  fromY: z.union([z.string(), z.number()]).optional(),
  toX: z.union([z.string(), z.number()]).optional(),
  toY: z.union([z.string(), z.number()]).optional(),
  waypoints: z.array(z.object({
    x: z.union([z.string(), z.number()]),
    y: z.union([z.string(), z.number()]),
  })).optional(),
  duration: z.number().default(2),
  delay: z.number().default(0).optional(),
  repeat: z.union([z.literal("infinite"), z.number()]).default("infinite"),
  ease: z.string().default("easeInOut"),
});
export type ElementAnimation = z.infer<typeof ElementAnimationSchema>;

// ─── Entry animation for elements ───
export const EntryAnimationSchema = z.object({
  type: z.enum(["fade_in", "slide_up", "slide_down", "slide_left", "slide_right", "scale_in", "typewriter", "none"]).default("fade_in"),
  delay: z.number().default(0),
  duration: z.number().default(0.5),
});
export type EntryAnimation = z.infer<typeof EntryAnimationSchema>;

// ─── Element types ───
export const ElementTypeSchema = z.enum([
  "heading", "text", "code", "list", "callout", "image",
  "node", "animated", "divider", "spacer",
]);
export type ElementType = z.infer<typeof ElementTypeSchema>;

// ─── Base element ───
export const BaseElementSchema = z.object({
  id: z.string().optional(),
  entryAnimation: EntryAnimationSchema.optional(),
  className: z.string().optional(),   // additional Tailwind classes
  padding: z.string().optional(),     // e.g. "p-4", "px-6 py-4"
  width: z.string().optional(),       // e.g. "100%", "400px"
  maxWidth: z.string().optional(),    // e.g. "600px"
});

// ─── Heading element ───
export const HeadingElementSchema = BaseElementSchema.extend({
  type: z.literal("heading"),
  text: z.string(),
  level: z.enum(["h1", "h2", "h3"]).default("h1"),
  alignment: z.enum(["left", "center", "right"]).default("center"),
  gradient: z.string().optional(),  // e.g. "from-blue-400 to-purple-400"
});

// ─── Text / body element ───
export const TextElementSchema = BaseElementSchema.extend({
  type: z.literal("text"),
  text: z.string(),
  fontSize: z.enum(["sm", "base", "lg", "xl", "2xl"]).default("base"),
  alignment: z.enum(["left", "center", "right"]).default("left").optional(),
  color: z.string().optional(),
});

// ─── Code element ───
export const CodeElementSchema = BaseElementSchema.extend({
  type: z.literal("code"),
  code: z.string(),
  language: z.string().default("typescript"),
  highlightedLines: z.array(z.number()).default([]),
  fileName: z.string().optional(),
  theme: z.enum(["dark", "light"]).default("dark").optional(),
});

// ─── List element ───
export const ListElementSchema = BaseElementSchema.extend({
  type: z.literal("list"),
  items: z.array(z.string()).min(1),
  style: z.enum(["bullet", "numbered", "icon", "check"]).default("bullet"),
  icon: z.string().optional(),  // emoji when style=icon
});

// ─── Callout / highlight box ───
export const CalloutElementSchema = BaseElementSchema.extend({
  type: z.literal("callout"),
  text: z.string(),
  variant: z.enum(["info", "warning", "highlight", "tip"]).default("highlight"),
  icon: z.string().optional(),
});

// ─── Image element ───
export const ImageElementSchema = BaseElementSchema.extend({
  type: z.literal("image"),
  src: z.string(),         // URL or "prompt://describe what the image should show"
  alt: z.string().default("Image"),
  width: z.string().optional(),
  height: z.string().optional(),
  rounded: z.enum(["none", "sm", "md", "lg", "full"]).default("md"),
  shadow: z.boolean().default(false),
});

// ─── Node element (positioned diagram node) ───
export const NodeElementSchema = BaseElementSchema.extend({
  type: z.literal("node"),
  label: z.string(),
  icon: z.string().optional(),
  x: z.union([z.string(), z.number()]).default("50%"),
  y: z.union([z.string(), z.number()]).default("50%"),
  size: z.enum(["sm", "md", "lg"]).default("md"),
  color: z.string().optional(),
  borderColor: z.string().optional(),
  borderWidth: z.string().optional(),
  borderRadius: z.string().optional(),
  bgColor: z.string().optional(),
  pulse: z.boolean().default(false).optional(),
});

// ─── Animated element (something that moves/animates continuously) ───
export const AnimatedElementSchema = BaseElementSchema.extend({
  type: z.literal("animated"),
  content: z.string(),          // text or emoji displayed
  x: z.union([z.string(), z.number()]).default("50%"),
  y: z.union([z.string(), z.number()]).default("50%"),
  fontSize: z.string().default("2rem"),
  animations: z.array(ElementAnimationSchema).min(1),
});

// ─── Divider ───
export const DividerElementSchema = BaseElementSchema.extend({
  type: z.literal("divider"),
  style: z.enum(["line", "dots", "gradient"]).default("line"),
});

// ─── Spacer (vertical space) ───
export const SpacerElementSchema = BaseElementSchema.extend({
  type: z.literal("spacer"),
  height: z.string().default("1rem"),
});

// ─── Union of all element types ───
export const SceneElementSchema = z.discriminatedUnion("type", [
  HeadingElementSchema,
  TextElementSchema,
  CodeElementSchema,
  ListElementSchema,
  CalloutElementSchema,
  ImageElementSchema,
  NodeElementSchema,
  AnimatedElementSchema,
  DividerElementSchema,
  SpacerElementSchema,
]);
export type SceneElement = z.infer<typeof SceneElementSchema>;

// ─── New Scene (slide) ───
export const SceneSchema = z.object({
  id: z.string().describe("Unique scene identifier (e.g. scene_1)"),
  title: z.string().describe("Short summary of this scene"),
  description: z.string().optional().describe("Voiceover narration script"),
  duration: z.number().min(1).max(60).default(6).describe("Scene duration in seconds"),
  transition: TransitionTypeSchema.default("fade").describe("How this scene enters"),
  background: BackgroundSchema.default({ type: "solid", value: "#050505" }),
  elements: z.array(SceneElementSchema).default([]),
});
export type Scene = z.infer<typeof SceneSchema>;

// ─── Complete Video Configuration ───
export const VideoConfigSchema = z.object({
  title: z.string().min(1).default("Untitled Animation"),
  fps: z.number().default(30),
  resolution: z.enum(["1080p", "720p"]).default("1080p"),
  theme: z.enum(["dark_minimal", "cyberpunk", "gruvbox"]).default("dark_minimal"),
  scenes: z.array(SceneSchema).min(1),
});
export type VideoConfig = z.infer<typeof VideoConfigSchema>;

// ─── API request schemas ───
export const PromptRequestSchema = z.object({
  prompt: z.string().min(3),
  theme: z.enum(["dark_minimal", "cyberpunk", "gruvbox"]).optional(),
  provider: AiProviderSchema.optional(),
  model: AiModelSchema.optional(),
});
export const ScriptRequestSchema = z.object({
  script: z.string().min(5),
  theme: z.enum(["dark_minimal", "cyberpunk", "gruvbox"]).optional(),
  provider: AiProviderSchema.optional(),
  model: AiModelSchema.optional(),
});

// ─── Helper: extract all image prompts from a config ───
export function extractImagePrompts(config: VideoConfig): { sceneId: string; elementId: string | undefined; prompt: string }[] {
  const results: { sceneId: string; elementId: string | undefined; prompt: string }[] = [];
  for (const scene of config.scenes) {
    for (const el of scene.elements) {
      if (el.type === "image" && el.src.startsWith("prompt://")) {
        results.push({
          sceneId: scene.id,
          elementId: el.id,
          prompt: el.src.replace("prompt://", ""),
        });
      }
    }
  }
  return results;
}
