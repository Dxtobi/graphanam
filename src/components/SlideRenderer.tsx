import { motion } from "motion/react";
import type { Scene, SceneElement } from "../types.ts";
import HeadingElement from "./elements/HeadingElement.tsx";
import TextElement from "./elements/TextElement.tsx";
import CodeElement from "./elements/CodeElement.tsx";
import ListElement from "./elements/ListElement.tsx";
import CalloutElement from "./elements/CalloutElement.tsx";
import ImageElement from "./elements/ImageElement.tsx";
import NodeElement from "./elements/NodeElement.tsx";
import AnimatedElement from "./elements/AnimatedElement.tsx";
import DividerElement from "./elements/DividerElement.tsx";
import SpacerElement from "./elements/SpacerElement.tsx";

interface SlideRendererProps {
  scene: Scene;
  theme?: "dark_minimal" | "cyberpunk" | "gruvbox";
  resolvedImages?: Record<string, string>;
}

const themeBgDefaults: Record<string, string> = {
  dark_minimal: "#050505",
  cyberpunk: "#0a0616",
  gruvbox: "#1d2021",
};

const themeBgGradients: Record<string, string> = {
  dark_minimal: "from-[#050505] via-[#0D0D0D] to-[#050505]",
  cyberpunk: "from-[#08020f] via-[#1a052e] to-[#010103]",
  gruvbox: "from-[#1d2021] via-[#282828] to-[#1d2021]",
};

const transitionVariants: Record<string, any> = {
  fade: { initial: { opacity: 0 }, animate: { opacity: 1 } },
  slide_left: { initial: { opacity: 0, x: 100 }, animate: { opacity: 1, x: 0 } },
  slide_right: { initial: { opacity: 0, x: -100 }, animate: { opacity: 1, x: 0 } },
  slide_up: { initial: { opacity: 0, y: 100 }, animate: { opacity: 1, y: 0 } },
  slide_down: { initial: { opacity: 0, y: -100 }, animate: { opacity: 1, y: 0 } },
  zoom_in: { initial: { opacity: 0, scale: 0.8 }, animate: { opacity: 1, scale: 1 } },
  zoom_out: { initial: { opacity: 0, scale: 1.2 }, animate: { opacity: 1, scale: 1 } },
  none: { initial: {}, animate: {} },
};

function baseStyle(el: SceneElement): Record<string, string | undefined> {
  return {
    padding: el.padding || undefined,
    width: el.width || undefined,
    maxWidth: el.maxWidth || undefined,
  };
}

function renderElement(el: SceneElement, idx: number, theme: string, resolvedImages: Record<string, string>) {
  const key = el.id || `el-${idx}`;
  const delay = el.entryAnimation?.delay ?? idx * 0.1;
  const bs = baseStyle(el);

  switch (el.type) {
    case "heading":
      return (
        <motion.div key={key} style={bs} initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5 }}>
          <HeadingElement type="heading" text={el.text} level={el.level} alignment={el.alignment} gradient={el.gradient} className={el.className} theme={theme} />
        </motion.div>
      );
    case "text":
      return (
        <motion.div key={key} style={bs} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5 }}>
          <TextElement type="text" text={el.text} fontSize={el.fontSize} alignment={el.alignment || "left"} color={el.color} className={el.className} theme={theme} />
        </motion.div>
      );
    case "code":
      return (
        <motion.div key={key} style={bs} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5 }}>
          <CodeElement type="code" code={el.code} language={el.language} highlightedLines={el.highlightedLines} fileName={el.fileName} theme={el.theme} className={el.className} />
        </motion.div>
      );
    case "list":
      return (
        <motion.div key={key} style={bs} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay, duration: 0.4 }}>
          <ListElement type="list" items={el.items} style={el.style} icon={el.icon} className={el.className} theme={theme} />
        </motion.div>
      );
    case "callout":
      return (
        <motion.div key={key} style={bs} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay, duration: 0.4 }}>
          <CalloutElement type="callout" text={el.text} variant={el.variant} icon={el.icon} className={el.className} theme={theme} />
        </motion.div>
      );
    case "image":
      return (
        <motion.div key={key} style={bs} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay, duration: 0.5 }}>
          <ImageElement type="image" src={el.src} alt={el.alt} width={el.width} height={el.height} rounded={el.rounded} shadow={el.shadow} className={el.className} theme={theme} resolvedSrc={resolvedImages[el.src]} />
        </motion.div>
      );
    case "node":
      return (
        <motion.div key={key} style={bs} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <NodeElement type="node" label={el.label} icon={el.icon} x={el.x} y={el.y} size={el.size} color={el.color} borderColor={el.borderColor} borderWidth={el.borderWidth} borderRadius={el.borderRadius} bgColor={el.bgColor} pulse={el.pulse || false} className={el.className} theme={theme} />
        </motion.div>
      );
    case "animated":
      return <div key={key} style={bs}><AnimatedElement type="animated" content={el.content} x={el.x} y={el.y} fontSize={el.fontSize} animations={el.animations} className={el.className} theme={theme} /></div>;
    case "divider":
      return (
        <motion.div key={key} style={bs} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <DividerElement type="divider" style={el.style} className={el.className} theme={theme} />
        </motion.div>
      );
    case "spacer":
      return <div key={key}><SpacerElement type="spacer" height={el.height} theme={theme} /></div>;
    default:
      return null;
  }
}

export default function SlideRenderer({ scene, theme = "dark_minimal", resolvedImages = {} }: SlideRendererProps) {
  const { background, transition = "fade", elements } = scene;
  const variants = transitionVariants[transition] || transitionVariants.fade;

  const bgStyle = background.type === "gradient"
    ? `bg-gradient-to-b ${background.value || themeBgGradients[theme]}`
    : "";

  const bgColor = background.type === "solid"
    ? (background.value || themeBgDefaults[theme])
    : "transparent";

  return (
    <motion.div
      key={scene.id}
      className={`relative w-full h-full flex flex-col overflow-hidden rounded-xl ${bgStyle}`}
      style={{ backgroundColor: bgColor }}
      initial={variants.initial}
      animate={variants.animate}
      transition={{ duration: 0.6, ease: "easeInOut" }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-0" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-accent/5 blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none z-0" />

      <div className="relative z-10 flex-1 flex flex-col p-6 md:p-8 gap-4 overflow-y-auto">
        {elements.map((el, idx) => renderElement(el, idx, theme, resolvedImages))}
      </div>
    </motion.div>
  );
}
