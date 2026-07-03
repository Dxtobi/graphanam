import type { SceneElement } from "../../types";

export function renderImage(el: SceneElement & { type: "image" }, frame: number, fps: number) {
  const roundedMap: Record<string, number> = { none: 0, sm: 4, md: 8, lg: 12, full: 9999 };
  const borderRadius = roundedMap[el.rounded || "md"] || 8;

  return (
    <div style={{
      padding: el.padding || undefined,
      width: el.width || "auto",
      maxWidth: el.maxWidth || undefined,
      textAlign: "center" as const,
    }}>
      <img
        src={el.src}
        alt={el.alt || ""}
        style={{
          width: el.width || "auto",
          height: el.height || "auto",
          borderRadius,
          boxShadow: el.shadow ? "0 10px 30px rgba(0,0,0,0.5)" : undefined,
          objectFit: "cover",
        }}
      />
    </div>
  );
}
