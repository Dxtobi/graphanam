import React from "react";
import { Settings, Plus, Trash2, GripVertical } from "lucide-react";
import type { Scene, SceneElement } from "../types.ts";

interface SceneFormEditorProps {
  scene: Scene;
  onChange: (updatedScene: Scene) => void;
}

const elementColors: Record<string, string> = {
  heading: "border-blue-500/30 bg-blue-500/5",
  text: "border-slate-500/30 bg-slate-500/5",
  code: "border-emerald-500/30 bg-emerald-500/5",
  list: "border-purple-500/30 bg-purple-500/5",
  callout: "border-amber-500/30 bg-amber-500/5",
  image: "border-pink-500/30 bg-pink-500/5",
  node: "border-cyan-500/30 bg-cyan-500/5",
  animated: "border-rose-500/30 bg-rose-500/5",
  divider: "border-zinc-500/30 bg-zinc-500/5",
  spacer: "border-zinc-500/30 bg-zinc-500/5",
};

function ElementEditor({ el, index, onChange, onDelete }: {
  el: SceneElement;
  index: number;
  onChange: (updated: SceneElement) => void;
  onDelete: () => void;
}) {
  const set = (field: string, value: any) => {
    onChange({ ...el, [field]: value } as SceneElement);
  };

  const bg = elementColors[el.type] || "border-zinc-500/30 bg-zinc-500/5";

  return (
    <div className={`border rounded-lg p-3 space-y-2 ${bg}`}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
          #{index + 1} — {el.type}
        </span>
        <button onClick={onDelete} className="text-rose-400 hover:text-rose-300 bg-none border-none cursor-pointer p-1">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {el.type === "heading" && (
        <>
          <input value={el.text} onChange={e => set("text", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="Heading text" />
          <select value={el.level} onChange={e => set("level", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-300">
            <option value="h1">H1</option><option value="h2">H2</option><option value="h3">H3</option>
          </select>
          <select value={el.alignment} onChange={e => set("alignment", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-300">
            <option value="center">Center</option><option value="left">Left</option><option value="right">Right</option>
          </select>
          <input value={el.gradient || ""} onChange={e => set("gradient", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="Gradient (e.g. from-blue-400 to-purple-400)" />
        </>
      )}

      {el.type === "text" && (
        <>
          <textarea value={el.text} onChange={e => set("text", e.target.value)} className="w-full h-16 bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200 resize-none" placeholder="Body text" />
          <select value={el.fontSize || "base"} onChange={e => set("fontSize", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-300">
            <option value="sm">Small</option><option value="base">Base</option><option value="lg">Large</option><option value="xl">XL</option><option value="2xl">2XL</option>
          </select>
        </>
      )}

      {el.type === "code" && (
        <>
          <textarea value={el.code} onChange={e => set("code", e.target.value)} className="w-full h-24 bg-dark-bg border border-border-subtle rounded p-1.5 text-xs font-mono text-emerald-400 resize-none" placeholder="Code..." />
          <input value={el.language || "typescript"} onChange={e => set("language", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="Language" />
          <input value={el.fileName || ""} onChange={e => set("fileName", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="File name" />
        </>
      )}

      {el.type === "list" && (
        <>
          <select value={el.style} onChange={e => set("style", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-300">
            <option value="bullet">Bullet</option><option value="numbered">Numbered</option><option value="icon">Icon</option><option value="check">Check</option>
          </select>
          {el.items.map((item, i) => (
            <div key={i} className="flex gap-1">
              <input value={item} onChange={e => { const items = [...el.items]; items[i] = e.target.value; set("items", items); }} className="flex-1 bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" />
              <button onClick={() => { const items = el.items.filter((_, j) => j !== i); set("items", items); }} className="text-rose-400 bg-none border-none cursor-pointer text-xs">✕</button>
            </div>
          ))}
          <button onClick={() => set("items", [...el.items, ""])} className="text-[10px] text-accent hover:text-emerald-300 bg-none border-none cursor-pointer">+ Add item</button>
        </>
      )}

      {el.type === "callout" && (
        <>
          <textarea value={el.text} onChange={e => set("text", e.target.value)} className="w-full h-16 bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200 resize-none" placeholder="Callout text" />
          <select value={el.variant} onChange={e => set("variant", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-300">
            <option value="highlight">Highlight</option><option value="info">Info</option><option value="warning">Warning</option><option value="tip">Tip</option>
          </select>
          <input value={el.icon || ""} onChange={e => set("icon", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="Icon emoji (optional)" />
        </>
      )}

      {el.type === "image" && (
        <>
          <input value={el.src} onChange={e => set("src", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200 font-mono" placeholder="URL or prompt://description" />
          <input value={el.alt} onChange={e => set("alt", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="Alt text" />
          <div className="flex gap-2">
            <input value={el.width || ""} onChange={e => set("width", e.target.value)} className="flex-1 bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="Width" />
            <input value={el.height || ""} onChange={e => set("height", e.target.value)} className="flex-1 bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="Height" />
          </div>
        </>
      )}

      {el.type === "node" && (
        <>
          <input value={el.label} onChange={e => set("label", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="Label" />
          <input value={el.icon || ""} onChange={e => set("icon", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="Icon emoji" />
          <div className="flex gap-2">
            <input value={el.x as string} onChange={e => set("x", e.target.value)} className="flex-1 bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200 font-mono" placeholder="X (e.g. 50%)" />
            <input value={el.y as string} onChange={e => set("y", e.target.value)} className="flex-1 bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200 font-mono" placeholder="Y (e.g. 50%)" />
          </div>
          <select value={el.size} onChange={e => set("size", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-300">
            <option value="sm">Small</option><option value="md">Medium</option><option value="lg">Large</option>
          </select>
          <div className="flex items-center gap-2">
            <label className="text-[10px] text-slate-500">Pulse</label>
            <input type="checkbox" checked={!!el.pulse} onChange={e => set("pulse", e.target.checked)} className="accent-accent" />
          </div>
          <div className="border-t border-border-subtle/30 pt-2 mt-1">
            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Shape Style</span>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <div>
                <label className="text-[9px] text-slate-500">Border Color</label>
                <input value={el.borderColor || ""} onChange={e => set("borderColor", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1 text-[10px] text-slate-200 font-mono" placeholder="#3b82f6" />
              </div>
              <div>
                <label className="text-[9px] text-slate-500">Border Width</label>
                <input value={el.borderWidth || ""} onChange={e => set("borderWidth", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1 text-[10px] text-slate-200 font-mono" placeholder="2px" />
              </div>
              <div>
                <label className="text-[9px] text-slate-500">Border Radius</label>
                <input value={el.borderRadius || ""} onChange={e => set("borderRadius", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1 text-[10px] text-slate-200 font-mono" placeholder="1rem" />
              </div>
              <div>
                <label className="text-[9px] text-slate-500">Background</label>
                <input value={el.bgColor || ""} onChange={e => set("bgColor", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1 text-[10px] text-slate-200 font-mono" placeholder="rgba(0,0,0,0.4)" />
              </div>
            </div>
          </div>
        </>
      )}

      {el.type === "animated" && (
        <>
          <input value={el.content} onChange={e => set("content", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200" placeholder="Content (emoji/text)" />
          <input value={el.fontSize || "2rem"} onChange={e => set("fontSize", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1.5 text-xs text-slate-200 font-mono" placeholder="Font size" />
        </>
      )}

      {/* Shared layout fields */}
      <div className="border-t border-border-subtle/20 pt-2 mt-1">
        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Layout</span>
        <div className="grid grid-cols-3 gap-2 mt-1">
          <div>
            <label className="text-[9px] text-slate-500">Padding</label>
            <input value={el.padding || ""} onChange={e => set("padding", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1 text-[10px] text-slate-200 font-mono" placeholder="p-4" />
          </div>
          <div>
            <label className="text-[9px] text-slate-500">Width</label>
            <input value={el.width || ""} onChange={e => set("width", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1 text-[10px] text-slate-200 font-mono" placeholder="100%" />
          </div>
          <div>
            <label className="text-[9px] text-slate-500">Max Width</label>
            <input value={el.maxWidth || ""} onChange={e => set("maxWidth", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-1 text-[10px] text-slate-200 font-mono" placeholder="600px" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SceneFormEditor({ scene, onChange }: SceneFormEditorProps) {
  const updateCommon = (field: string, value: any) => {
    onChange({ ...scene, [field]: value });
  };

  const updateElement = (index: number, updated: SceneElement) => {
    const elements = [...scene.elements];
    elements[index] = updated;
    onChange({ ...scene, elements });
  };

  const deleteElement = (index: number) => {
    onChange({ ...scene, elements: scene.elements.filter((_, i) => i !== index) });
  };

  const addElement = (type: SceneElement["type"]) => {
    const base: any = { type, id: `el_${Date.now()}`, className: "" };
    switch (type) {
      case "heading": base.text = "New Heading"; base.level = "h2"; base.alignment = "center"; break;
      case "text": base.text = "New text content"; base.fontSize = "base"; base.alignment = "left"; break;
      case "code": base.code = "// code"; base.language = "typescript"; base.highlightedLines = []; break;
      case "list": base.items = ["Item 1", "Item 2"]; base.style = "bullet"; break;
      case "callout": base.text = "Callout text"; base.variant = "highlight"; break;
      case "image": base.src = "prompt://description"; base.alt = "Image"; base.rounded = "md"; base.shadow = false; break;
      case "node": base.label = "Node"; base.x = "50%"; base.y = "50%"; base.size = "md"; base.pulse = false; break;
      case "animated": base.content = "✨"; base.x = "50%"; base.y = "50%"; base.fontSize = "2rem"; base.animations = [{ type: "float", duration: 2.5, repeat: "infinite", ease: "easeInOut" }]; break;
      case "divider": base.style = "line"; break;
      case "spacer": base.height = "1rem"; break;
    }
    onChange({ ...scene, elements: [...scene.elements, base as SceneElement] });
  };

  return (
    <div className="bg-surface border border-border-subtle rounded-xl p-5 space-y-5 shadow-lg">
      <div className="flex items-center space-x-2 border-b border-border-subtle pb-3">
        <Settings className="w-4 h-4 text-accent" />
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
          Slide Editor
        </h3>
      </div>

      {/* Common scene fields */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-500 uppercase">Slide Title</label>
          <input value={scene.title} onChange={e => updateCommon("title", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-accent" />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-500 uppercase">Duration (s)</label>
          <input type="number" min={1} max={60} value={scene.duration} onChange={e => updateCommon("duration", Number(e.target.value))} className="w-full bg-dark-bg border border-border-subtle rounded p-2 text-xs text-slate-200" />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-500 uppercase">Transition</label>
          <select value={scene.transition} onChange={e => updateCommon("transition", e.target.value)} className="w-full bg-dark-bg border border-border-subtle rounded p-2 text-xs text-slate-300">
            {["fade", "slide_left", "slide_right", "slide_up", "slide_down", "zoom_in", "zoom_out", "none"].map(t => (
              <option key={t} value={t}>{t.replace("_", " ")}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1">
        <label className="text-[10px] font-mono text-slate-500 uppercase">Voiceover Script</label>
        <textarea value={scene.description || ""} onChange={e => updateCommon("description", e.target.value)} className="w-full h-16 bg-dark-bg border border-border-subtle rounded p-2 text-xs text-slate-300 resize-none" />
      </div>

      {/* Background */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-500 uppercase">Background Type</label>
          <select value={scene.background.type} onChange={e => updateCommon("background", { ...scene.background, type: e.target.value })} className="w-full bg-dark-bg border border-border-subtle rounded p-2 text-xs text-slate-300">
            <option value="solid">Solid</option>
            <option value="gradient">Gradient</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-500 uppercase">{scene.background.type === "gradient" ? "Gradient Classes" : "Hex Color"}</label>
          <input value={scene.background.value} onChange={e => updateCommon("background", { ...scene.background, value: e.target.value })} className="w-full bg-dark-bg border border-border-subtle rounded p-2 text-xs text-slate-200 font-mono" />
        </div>
      </div>

      {/* Elements */}
      <div className="border-t border-border-subtle/50 pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
            Elements ({scene.elements.length})
          </span>
          <div className="flex gap-1 flex-wrap">
            {(["heading", "text", "code", "list", "callout", "image", "node", "animated", "divider", "spacer"] as const).map(type => (
              <button key={type} onClick={() => addElement(type)} className="text-[9px] px-1.5 py-1 bg-accent/10 hover:bg-accent/20 border border-accent/20 rounded text-accent font-mono cursor-pointer">
                +{type}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
          {scene.elements.map((el, i) => (
            <div key={i}>
              <ElementEditor el={el} index={i} onChange={(u) => updateElement(i, u)} onDelete={() => deleteElement(i)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
