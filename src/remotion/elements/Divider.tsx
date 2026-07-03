import type { SceneElement } from "../../types";

export function renderDivider(el: SceneElement & { type: "divider" }, frame: number, fps: number) {
  return (
    <div style={{
      padding: el.padding || undefined,
      width: el.width || "100%",
      maxWidth: el.maxWidth || undefined,
    }}>
      {el.style === "dots" ? (
        <div style={{ display: "flex", gap: 6, justifyContent: "center", padding: "0.5rem 0" }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "rgba(255,255,255,0.2)" }} />
          ))}
        </div>
      ) : el.style === "gradient" ? (
        <div style={{ height: 2, background: "linear-gradient(to right, transparent, rgba(255,255,255,0.3), transparent)" }} />
      ) : (
        <div style={{ height: 1, background: "rgba(255,255,255,0.1)" }} />
      )}
    </div>
  );
}
