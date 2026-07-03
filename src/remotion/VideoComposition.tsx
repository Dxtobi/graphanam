import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import type { VideoConfig, Scene, SceneElement } from "../types";
import { renderHeading } from "./elements/Heading";
import { renderText } from "./elements/Text";
import { renderCode } from "./elements/Code";
import { renderList } from "./elements/List";
import { renderCallout } from "./elements/Callout";
import { renderImage } from "./elements/Image";
import { renderNode } from "./elements/Node";
import { renderAnimated } from "./elements/Animated";
import { renderDivider } from "./elements/Divider";
import { renderSpacer } from "./elements/Spacer";

const TRANSITION_DURATION = 0.5; // seconds for scene transitions

interface VideoCompositionProps {
  config?: VideoConfig;
}

export default function VideoComposition({ config }: VideoCompositionProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!config) return null;

  const scenes = config.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#050505" }}>
      {scenes.map((scene, idx) => {
        const sceneStart = scenes.slice(0, idx).reduce((sum, s) => sum + s.duration, 0) * fps;
        const sceneDuration = scene.duration * fps;
        const localFrame = frame - sceneStart;

        // Don't render if too far outside the scene window
        if (localFrame < -fps * TRANSITION_DURATION || localFrame > sceneDuration + fps * TRANSITION_DURATION) {
          return null;
        }

        // Compute transition opacity
        let opacity = 1;
        if (localFrame < 0) {
          // Entering from previous scene
          const enterProgress = (localFrame + fps * TRANSITION_DURATION) / (fps * TRANSITION_DURATION);
          opacity = interpolate(enterProgress, [0, 1], [0, 1]);
        } else if (localFrame > sceneDuration) {
          // Exiting to next scene
          const exitProgress = (localFrame - sceneDuration) / (fps * TRANSITION_DURATION);
          opacity = interpolate(exitProgress, [0, 1], [1, 0]);
        }

        return (
          <Sequence
            key={scene.id}
            from={sceneStart - fps * TRANSITION_DURATION}
            durationInFrames={sceneDuration + 2 * fps * TRANSITION_DURATION}
          >
            <div style={{ opacity, width: "100%", height: "100%" }}>
              <SceneRenderer
                scene={scene}
                localFrame={Math.max(0, Math.min(localFrame, sceneDuration))}
                fps={fps}
              />
            </div>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
}

function getBackgroundStyle(scene: Scene): Record<string, any> {
  const bg = scene.background;
  if (!bg || bg.type === "solid") {
    return { backgroundColor: bg?.value || "#050505" };
  }
  if (bg.type === "gradient") {
    // Parse Tailwind arbitrary value syntax: from-[#xxx] via-[#xxx] to-[#xxx]
    const hexColors = (bg.value || "").match(/#[0-9a-fA-F]{3,8}/g);
    if (hexColors && hexColors.length >= 2) {
      return { background: `linear-gradient(to bottom, ${hexColors.join(", ")})` };
    }
  }
  return { backgroundColor: "#050505" };
}

function SceneRenderer({ scene, localFrame, fps }: { scene: Scene; localFrame: number; fps: number }) {
  const bgStyle = getBackgroundStyle(scene);

  return (
    <AbsoluteFill style={bgStyle}>
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "1.5rem 2.5rem",
          gap: "0.5rem",
          overflow: "hidden",
        }}
      >
        {scene.elements.map((el, idx) => {
          const e = el as any;
          const delay = e.entryAnimation?.delay ?? idx * 0.1;
          const animDur = e.entryAnimation?.duration ?? 0.5;
          const animType = e.entryAnimation?.type || "fade_in";
          const eStart = delay * fps;
          const eEnd = eStart + animDur * fps;
          const progress = interpolate(localFrame, [eStart, eEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const animStyle = getEntryAnimationStyle(animType, progress);
          return (
            <div key={el.id || `el-${idx}`} style={{ ...animStyle, padding: e.padding || undefined, width: e.width || undefined, maxWidth: e.maxWidth || undefined }}>
              {renderElement(el, localFrame, fps)}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function getEntryAnimationStyle(type: string, progress: number): Record<string, any> {
  switch (type) {
    case "fade_in":
      return { opacity: progress };
    case "slide_left":
      return { opacity: progress, transform: `translateX(${interpolate(progress, [0, 1], [100, 0])}px)` };
    case "slide_right":
      return { opacity: progress, transform: `translateX(${interpolate(progress, [0, 1], [-100, 0])}px)` };
    case "slide_up":
      return { opacity: progress, transform: `translateY(${interpolate(progress, [0, 1], [100, 0])}px)` };
    case "slide_down":
      return { opacity: progress, transform: `translateY(${interpolate(progress, [0, 1], [-100, 0])}px)` };
    case "scale_in":
      return { opacity: progress, transform: `scale(${interpolate(progress, [0, 1], [0.8, 1])})` };
    case "typewriter":
      return { opacity: progress };
    default:
      return { opacity: progress };
  }
}

function renderElement(el: SceneElement, frame: number, fps: number): React.ReactNode {
  switch (el.type) {
    case "heading": return renderHeading(el as any, frame, fps);
    case "text": return renderText(el as any, frame, fps);
    case "code": return renderCode(el as any, frame, fps);
    case "list": return renderList(el as any, frame, fps);
    case "callout": return renderCallout(el as any, frame, fps);
    case "image": return renderImage(el as any, frame, fps);
    case "node": return renderNode(el as any, frame, fps);
    case "animated": return renderAnimated(el as any, frame, fps);
    case "divider": return renderDivider(el as any, frame, fps);
    case "spacer": return renderSpacer(el as any, frame, fps);
    default: return null;
  }
}
