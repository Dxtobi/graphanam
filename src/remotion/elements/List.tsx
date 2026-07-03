import type { SceneElement } from "../../types";

export function renderList(el: SceneElement & { type: "list" }, frame: number, fps: number) {
  const style = el.style || "bullet";
  const bulletChar = style === "bullet" ? "•" : style === "numbered" ? "" : style === "check" ? "✅" : el.icon || "•";

  return (
    <div style={{
      padding: el.padding || undefined,
      width: el.width || undefined,
      maxWidth: el.maxWidth || undefined,
    }}>
      {el.items.map((item, i) => (
        <div key={i} style={{
          display: "flex",
          gap: 8,
          alignItems: "flex-start",
          marginBottom: 6,
          fontSize: 30,
          color: "#cbd5e1",
          fontFamily: "Inter, system-ui, sans-serif",
          lineHeight: 1.5,
        }}>
          <span style={{ flexShrink: 0, fontSize: 30, marginTop: 2 }}>
            {style === "numbered" ? `${i + 1}.` : bulletChar}
          </span>
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}
