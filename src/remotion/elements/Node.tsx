import { interpolate } from "remotion";
import type { SceneElement } from "../../types";

const sizeMap: Record<string, number> = { sm: 100, md: 140, lg: 180 };
const iconSizeMap: Record<string, number> = { sm: 40, md: 56, lg: 72 };

export function renderNode(el: SceneElement & { type: "node" }, frame: number, fps: number) {
  const sz = sizeMap[el.size || "md"] || 96;
  const iconSz = iconSizeMap[el.size || "md"] || 36;
  const pulseScale = el.pulse
    ? 1 + 0.05 * Math.sin((frame / fps) * Math.PI * 2)
    : 1;

  const borderColor = el.borderColor || el.color || "rgba(255,255,255,0.15)";
  const borderWidth = el.borderWidth || "2px";
  const borderRadius = el.borderRadius || "1rem";
  const bgColor = el.bgColor || "rgba(0,0,0,0.4)";

  return (
    <div
      style={{
        position: "absolute",
        left: el.x,
        top: el.y,
        transform: `translate(-50%, -50%) scale(${pulseScale})`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: sz,
          height: sz,
          border: `${borderWidth} solid ${borderColor}`,
          borderRadius,
          backgroundColor: bgColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backdropFilter: "blur(8px)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        }}
      >
        {el.icon && <span style={{ fontSize: iconSz }}>{el.icon}</span>}
      </div>
      <span
        style={{
          marginTop: 8,
          fontFamily: '"Inter", monospace',
          fontSize: 24,
          fontWeight: 500,
          color: "#cbd5e1",
          textAlign: "center",
          maxWidth: 120,
          lineHeight: 1.3,
        }}
      >
        {el.label}
      </span>
    </div>
  );
}
