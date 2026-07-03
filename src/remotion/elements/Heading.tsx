import { interpolate } from "remotion";
import type { SceneElement } from "../../types";

export function renderHeading(el: SceneElement & { type: "heading" }, frame: number, fps: number) {
  const level = el.level || "h1";
  const align = el.alignment || "center";
  const fontSize = level === "h1" ? 96 : level === "h2" ? 64 : 48;
  const gradientStyle = el.gradient
    ? { background: `linear-gradient(to right, ${el.gradient.replace(/from-|via-|to-/g, "").replace(/-/g, " ")})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" as const }
    : {};

  return (
    <div style={{ textAlign: align, ...(el.padding ? { padding: el.padding } : {}) }}>
      <div style={{
        fontSize,
        fontWeight: 700,
        lineHeight: 1.2,
        letterSpacing: "-0.02em",
        color: gradientStyle.WebkitBackgroundClip ? undefined : "#e2e8f0",
        fontFamily: "Inter, system-ui, sans-serif",
        ...gradientStyle,
        ...(el.width ? { width: el.width } : {}),
        ...(el.maxWidth ? { maxWidth: el.maxWidth } : {}),
      }}>
        {el.text}
      </div>
    </div>
  );
}
