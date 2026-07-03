import { Composition, getInputProps } from "remotion";
import VideoComposition from "./VideoComposition";
import type { VideoConfig } from "../types";

export const FPS = 30;

export function Root() {
  const inputProps = getInputProps() as { config?: VideoConfig } | null;
  const config = inputProps?.config;

  if (!config) {
    // Studio fallback — no config loaded
    return (
      <Composition
        id="TechanimVideo"
        component={VideoComposition}
        durationInFrames={300}
        fps={FPS}
        width={1920}
        height={1080}
      />
    );
  }

  const totalFrames = Math.max(1, Math.round(config.scenes.reduce((sum, s) => sum + s.duration, 0) * (config.fps || FPS)));
  return (
    <Composition
      id="TechanimVideo"
      component={VideoComposition}
      durationInFrames={totalFrames}
      fps={config.fps || FPS}
      width={1920}
      height={1080}
    />
  );
}
