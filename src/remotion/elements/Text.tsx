import type { SceneElement } from "../../types";

export function renderText(el: SceneElement & { type: "text" }, frame: number, fps: number) {
  const sizeMap: Record<string, number> = { sm: 28, base: 32, lg: 36, xl: 44, "2xl": 52 };
  const fontSize = sizeMap[el.fontSize || "base"] || 32;
  const align = el.alignment || "left";

  return (
    <div style={{
      fontSize,
      color: el.color || "#cbd5e1",
      textAlign: align,
      lineHeight: 1.6,
      fontFamily: "Inter, system-ui, sans-serif",
      padding: el.padding || undefined,
      width: el.width || undefined,
      maxWidth: el.maxWidth || undefined,
    }}>
      {el.text}
    </div>
  );
}
