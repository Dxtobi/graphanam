import type { SceneElement } from "../../types";

export function renderCode(el: SceneElement & { type: "code" }, frame: number, fps: number) {
  return (
    <div style={{
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: 28,
      lineHeight: 1.6,
      background: "rgba(0,0,0,0.4)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 12,
      padding: el.padding || "1rem",
      width: el.width || undefined,
      maxWidth: el.maxWidth || undefined,
      overflow: "auto",
    }}>
      {el.fileName && (
        <div style={{
          fontSize: 20,
          color: "#64748b",
          marginBottom: 8,
          fontFamily: '"JetBrains Mono", monospace',
        }}>
          {el.fileName}
        </div>
      )}
      <pre style={{ margin: 0, whiteSpace: "pre-wrap", color: "#10b981" }}>
        {el.code}
      </pre>
    </div>
  );
}
