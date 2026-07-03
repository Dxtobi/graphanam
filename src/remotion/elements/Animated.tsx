import { interpolate } from "remotion";
import type { SceneElement, ElementAnimation } from "../../types";

export function renderAnimated(el: SceneElement & { type: "animated" }, frame: number, fps: number) {
  const baseX = el.x || "50%";
  const baseY = el.y || "50%";
  const fontSize = el.fontSize || "2rem";

  // Compute animation offsets from all animations
  let offsetX = 0;
  let offsetY = 0;
  let scale = 1;
  let rotate = 0;
  let opacity = 1;

  if (el.animations) {
    for (const anim of el.animations) {
      computeAnimation(anim, frame, fps, (dx, dy, s, r, o) => {
        offsetX += dx;
        offsetY += dy;
        scale *= s;
        rotate += r;
        opacity *= o;
      });
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        left: baseX,
        top: baseY,
        transform: `translate(-50%, -50%) translate(${offsetX}px, ${offsetY}px) scale(${scale}) rotate(${rotate}deg)`,
        opacity,
        fontSize,
        lineHeight: 1,
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}
    >
      {el.content}
    </div>
  );
}

function computeAnimation(
  anim: ElementAnimation,
  frame: number,
  fps: number,
  apply: (dx: number, dy: number, scale: number, rotate: number, opacity: number) => void
) {
  const t = (frame / fps); // time in seconds
  const dur = anim.duration || 1;
  const repeat = anim.repeat === "infinite";
  const loopT = repeat ? t % dur : Math.min(t, dur);
  const progress = loopT / dur;

  switch (anim.type) {
    case "move": {
      if (anim.waypoints && anim.waypoints.length >= 2) {
        const segmentCount = anim.waypoints.length - 1;
        const segProgress = (progress * segmentCount) % 1;
        const segIndex = Math.min(Math.floor(progress * segmentCount), segmentCount - 1);
        const p0 = parseCoord(anim.waypoints[segIndex]);
        const p1 = parseCoord(anim.waypoints[Math.min(segIndex + 1, anim.waypoints.length - 1)]);
        const dx = p0.x + (p1.x - p0.x) * segProgress;
        const dy = p0.y + (p1.y - p0.y) * segProgress;
        apply(dx, dy, 1, 0, 1);
      }
      break;
    }
    case "pulse": {
      const s = 1 + 0.1 * Math.sin(loopT * Math.PI * 2 / dur * 3);
      apply(0, 0, s, 0, 1);
      break;
    }
    case "rotate": {
      const r = progress * 360;
      apply(0, 0, 1, r, 1);
      break;
    }
    case "float": {
      const dy = 20 * Math.sin(loopT * Math.PI * 2 / dur);
      apply(0, dy, 1, 0, 1);
      break;
    }
    case "bounce": {
      const dy = -30 * Math.abs(Math.sin(loopT * Math.PI * 2));
      apply(0, dy, 1, 0, 1);
      break;
    }
    case "fade": {
      const o = 0.5 + 0.5 * Math.sin(loopT * Math.PI * 2 / dur);
      apply(0, 0, 1, 0, o);
      break;
    }
  }
}

function parseCoord(v: { x?: string | number; y?: string | number }): { x: number; y: number } {
  return {
    x: typeof v.x === "number" ? v.x : parseInt(String(v.x || "0")) || 0,
    y: typeof v.y === "number" ? v.y : parseInt(String(v.y || "0")) || 0,
  };
}
