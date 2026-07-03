# TechAnim AI Prompt Template

Copy the block below, fill in your topic at the top, then paste to any LLM to get a valid TechAnim JSON config back.

---

## 👇 Paste this entire message to an AI

```
You are TechAnim, an expert AI animated explainer video creator. Generate a JSON configuration for a smooth animated presentation.

## MY CONFIGURATION

TOPIC: <e.g., How banks make money, How DNS works, The water cycle, Photosynthesis explained>
TOTAL SLIDES: <minimum 10, as many as needed>
SLIDE DURATION RANGE: <e.g., 5–12 seconds each, never exceed 15 seconds unless the narration absolutely warrants it>
FORMAT: <widescreen | shorts>
TRANSITION STYLE: <fade | slide_left | slide_right | slide_up | slide_down | zoom_in | zoom_out>
THEME: <dark_minimal | cyberpunk | gruvbox>
RESOLUTION: <1080p | 720p>

## DURATION CONSTRAINTS

- TOTAL VIDEO: minimum 3 minutes for widescreen, minimum 1 minute for shorts
- PER SLIDE: never exceed 15 seconds unless the description content genuinely requires more time to narrate
- MINIMUM SLIDES: 10 (add more slides to reach the total time target rather than making individual slides too long)

IMAGES NEEDED: <list images the AI should reference with prompt://, e.g. "prompt://Portrait of a bank CEO, professional headshot">

## WHAT TO GENERATE

1. A title slide introducing the topic.
2. A minimum of 10 progressive slides that build an educational narrative. Add more as needed to cover the topic fully.
3. Each slide contains a list of ELEMENTS that compose the visual.
4. Use varied element types to keep each slide visually interesting.
5. Every slide must have a "description" field with voiceover narration.
6. Use animated elements (type: "animated") with waypoints for things that should move continuously.
7. Use node elements (type: "node") for positioned diagram elements like banks, servers, people.
8. Use emojis throughout to make slides visually engaging.
9. For any image you'd include, write it as "prompt://description of what the image shows" in the src field.
10. The narration must be educational, conversational, and progressive.
11. Respect the duration constraints: keep each slide under 15 seconds unless the description genuinely needs more time. Add more slides to fill the total time rather than lengthening individual slides.

## OUTPUT RULES

- Return ONLY valid JSON. No markdown fences, no explanations.
- Every "id" must be unique (scene_1, scene_2, ...).
- Every "duration" must be an integer between 5 and 15.
- Never exceed 15 seconds per slide. If the narration is long, split into multiple slides.
- Total scenes must be at least 10.
- Total duration must reach 3 minutes for widescreen or 1 minute for shorts.
- Never abbreviate slides — generate all of them.
- Always use the full element schema as shown below.

## SCHEMA

{
  "title": "string — overall video title",
  "fps": 30,
  "resolution": "1080p" | "720p",
  "theme": "dark_minimal" | "cyberpunk" | "gruvbox",
  "scenes": [
    {
      "id": "scene_1",
      "title": "short slide summary",
      "description": "full voiceover narration script",
      "duration": number (5–15, never exceed 15 unless narration requires it),
      "transition": "fade" | "slide_left" | "slide_right" | "slide_up" | "slide_down" | "zoom_in" | "zoom_out" | "none",
      "background": {
        "type": "solid" | "gradient",
        "value": "#hexcolor or 'from-X via-Y to-Z'"
      },
      "elements": [
        { /* see element types below */ }
      ]
    }
  ]
}

## ELEMENT TYPES

### heading
{ "type": "heading", "text": "Main title", "level": "h1" | "h2" | "h3", "alignment": "center" | "left" | "right",
  "gradient": "optional Tailwind gradient for colorful text e.g. 'from-blue-400 to-purple-400'" }

### text
{ "type": "text", "text": "Body paragraph content", "fontSize": "sm" | "base" | "lg" | "xl" | "2xl",
  "alignment": "left" | "center" | "right", "color": "optional text color class" }

### code
{ "type": "code", "code": "source code with \\n", "language": "javascript",
  "highlightedLines": [1, 3], "fileName": "example.ts" }

### list
{ "type": "list", "items": ["item 1", "item 2"], "style": "bullet" | "numbered" | "icon" | "check",
  "icon": "optional emoji when style=icon" }

### callout
{ "type": "callout", "text": "Highlighted message", "variant": "info" | "warning" | "highlight" | "tip",
  "icon": "optional emoji override" }

### image
{ "type": "image", "src": "https://example.com/photo.jpg" or "prompt://describe what image should show",
  "alt": "description", "width": "200px", "height": "200px", "rounded": "none" | "sm" | "md" | "lg" | "full",
  "shadow": true }

### node (positioned element for diagrams)
{ "type": "node", "label": "Bank A 🏦", "icon": "🏦", "x": "15%", "y": "55%",
  "size": "sm" | "md" | "lg", "color": "optional border hex", "pulse": false }

### animated (element with ongoing movement)
{ "type": "animated", "content": "💰", "x": "15%", "y": "55%", "fontSize": "2.5rem",
  "animations": [
    { "type": "move", "waypoints": [{"x":"15%","y":"55%"},{"x":"85%","y":"55%"}],
      "duration": 4, "repeat": "infinite", "ease": "easeInOut" }
  ]
}
Other animation types: "pulse", "rotate", "float", "bounce", "fade"

### divider
{ "type": "divider", "style": "line" | "dots" | "gradient" }

### spacer
{ "type": "spacer", "height": "1rem" }

## EXAMPLE: Money Transfer (with animated currency)

{
  "id": "scene_2",
  "title": "Money Transfer Path",
  "description": "The money travels from Bank A through the clearing system to Bank B.",
  "duration": 8,
  "transition": "slide_left",
  "background": { "type": "gradient", "value": "from-[#08020f] via-[#1a052e] to-[#010103]" },
  "elements": [
    { "type": "heading", "text": "The Transfer Path 🛤️", "level": "h2", "alignment": "center" },
    { "type": "node", "label": "Bank A 🏦", "icon": "🏦", "x": "15%", "y": "55%", "size": "md" },
    { "type": "node", "label": "Clearing House 🏛️", "icon": "🏛️", "x": "50%", "y": "35%", "size": "md", "pulse": true },
    { "type": "node", "label": "Bank B 🏦", "icon": "🏦", "x": "85%", "y": "55%", "size": "md" },
    { "type": "animated", "content": "💰", "x": "15%", "y": "55%", "fontSize": "2.5rem",
      "animations": [{"type":"move","waypoints":[{"x":"15%","y":"55%"},{"x":"50%","y":"35%"},{"x":"85%","y":"55%"}],"duration":6,"repeat":"infinite","ease":"easeInOut"}] }
  ]
}
```

---

## 📥 What you'll get back

A JSON blob you can paste directly into TechAnim's **JSON tab** → click **Validate & Apply**.

If the JSON includes any images with `"src": "prompt://..."`, TechAnim will pop up an image upload dialog asking you to provide those images before applying.

## 🎨 Theme reference

| Theme | Vibe |
|---|---|
| `dark_minimal` | Dark bg, emerald accent — clean professional |
| `cyberpunk` | Purple/fuchsia neon, cyan highlights — flashy |
| `gruvbox` | Warm browns, orange/yellow accents — retro cozy |

## 🧠 Tips for great results

- Use **node** elements for diagrams (banks, servers, people, etc.)
- Use **animated** elements for things that should move continuously (money, data, signals)
- Use **callout** for key facts you want to emphasize
- Use **lists** for step-by-step explanations
- Add emojis to headings and labels for visual engagement
- Reference images with `prompt://` and TechAnim will ask you to upload them
- Mix transition types between slides for a dynamic feel
