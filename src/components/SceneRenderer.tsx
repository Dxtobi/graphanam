import type { Scene } from "../types.ts";
import SlideRenderer from "./SlideRenderer.tsx";

// Legacy template components (kept for backward compatibility)
import TitleCard from "./TitleCard.tsx";
import CodeEditor from "./CodeEditor.tsx";
import CallStack from "./CallStack.tsx";
import EventLoop from "./EventLoop.tsx";

interface SceneRendererProps {
  scene: Scene;
  theme?: "dark_minimal" | "cyberpunk" | "gruvbox";
  resolvedImages?: Record<string, string>;
}

export default function SceneRenderer({ scene, theme = "dark_minimal", resolvedImages = {} }: SceneRendererProps) {
  // New flexible slide format
  if ("elements" in scene && Array.isArray(scene.elements)) {
    return <SlideRenderer scene={scene} theme={theme} resolvedImages={resolvedImages} />;
  }

  // Legacy template format (old scenes with template + params)
  const legacyScene = scene as any;
  const template = legacyScene.template || "title_card";
  const params = legacyScene.params || {};

  switch (template) {
    case "title_card":
      return (
        <TitleCard
          heading={params.heading || ""}
          subheading={params.subheading}
          alignment={params.alignment}
          bgGradient={params.bgGradient}
          theme={theme}
        />
      );
    case "code_editor":
      return (
        <CodeEditor
          code={params.code || ""}
          language={params.language}
          highlightedLines={params.highlightedLines}
          fileName={params.fileName}
          scrollOffset={params.scrollOffset}
          theme={theme}
        />
      );
    case "call_stack":
      return (
        <CallStack
          items={params.items || []}
          activeItem={params.activeItem}
          action={params.action}
          theme={theme}
        />
      );
    case "event_loop":
      return (
        <EventLoop
          callStack={params.callStack || []}
          webApis={params.webApis || []}
          callbackQueue={params.callbackQueue || []}
          activeComponent={params.activeComponent}
          phaseDescription={params.phaseDescription}
          theme={theme}
        />
      );
    default:
      return (
        <div className="flex items-center justify-center h-full text-zinc-500 font-mono text-sm border border-dashed border-zinc-800 rounded-xl p-8">
          Unsupported template: {template}
        </div>
      );
  }
}
