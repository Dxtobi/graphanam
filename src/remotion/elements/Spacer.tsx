import type { SceneElement } from "../../types";

export function renderSpacer(el: SceneElement & { type: "spacer" }, frame: number, fps: number) {
  const height = el.height || "1rem";
  return <div style={{ height, width: "100%" }} />;
}
