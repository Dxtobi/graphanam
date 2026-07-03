import type { SceneElement } from "../../types";

const variantStyles: Record<string, { border: string; bg: string; color: string; accent: string }> = {
  highlight: { border: "#10b981", bg: "rgba(16,185,129,0.1)", color: "#d1fae5", accent: "#10b981" },
  info: { border: "#3b82f6", bg: "rgba(59,130,246,0.1)", color: "#dbeafe", accent: "#3b82f6" },
  warning: { border: "#f59e0b", bg: "rgba(245,158,11,0.1)", color: "#fef3c7", accent: "#f59e0b" },
  tip: { border: "#8b5cf6", bg: "rgba(139,92,246,0.1)", color: "#ede9fe", accent: "#8b5cf6" },
};

export function renderCallout(el: SceneElement & { type: "callout" }, frame: number, fps: number) {
  const vs = variantStyles[el.variant || "highlight"];

  return (
    <div style={{
      border: `1px solid ${vs.border}`,
      background: vs.bg,
      borderRadius: 12,
      padding: el.padding || "0.75rem 1rem",
      display: "flex",
      gap: 10,
      alignItems: "flex-start",
      width: el.width || undefined,
      maxWidth: el.maxWidth || undefined,
    }}>
      {el.icon && <span style={{ fontSize: 36, flexShrink: 0 }}>{el.icon}</span>}
      <span style={{
        fontSize: 28,
        color: vs.color,
        fontFamily: "Inter, system-ui, sans-serif",
        lineHeight: 1.5,
      }}>
        {el.text}
      </span>
    </div>
  );
}
