import { motion } from "motion/react";
import type { AnimatedElementSchema, ElementAnimation } from "../../types.ts";
import type { z } from "zod";

type Props = z.infer<typeof AnimatedElementSchema> & { theme?: string };

function buildAnimateProps(animations: ElementAnimation[]) {
  const animate: Record<string, any> = {};
  const transition: Record<string, any> = {};

  for (const anim of animations) {
    switch (anim.type) {
      case "move":
        if (anim.waypoints && anim.waypoints.length > 0) {
          animate.x = anim.waypoints.map(w => w.x);
          animate.y = anim.waypoints.map(w => w.y);
        } else {
          animate.x = [anim.fromX || 0, anim.toX || 0];
          animate.y = [anim.fromY || 0, anim.toY || 0];
        }
        transition.x = { repeat: anim.repeat === "infinite" ? Infinity : anim.repeat, duration: anim.duration, ease: anim.ease, delay: anim.delay };
        transition.y = { repeat: anim.repeat === "infinite" ? Infinity : anim.repeat, duration: anim.duration, ease: anim.ease, delay: anim.delay };
        break;
      case "pulse":
        animate.scale = [1, 1.15, 1];
        transition.scale = { repeat: Infinity, duration: anim.duration || 1.5, ease: "easeInOut" };
        break;
      case "rotate":
        animate.rotate = [0, 360];
        transition.rotate = { repeat: Infinity, duration: anim.duration || 3, ease: "linear" };
        break;
      case "float":
        animate.y = [0, -10, 0];
        transition.y = { repeat: Infinity, duration: anim.duration || 2.5, ease: "easeInOut" };
        break;
      case "bounce":
        animate.y = [0, -20, 0];
        transition.y = { repeat: Infinity, duration: anim.duration || 0.8, ease: "easeOut" };
        break;
      case "fade":
        animate.opacity = [1, 0.3, 1];
        transition.opacity = { repeat: Infinity, duration: anim.duration || 2, ease: "easeInOut" };
        break;
    }
  }

  return { animate, transition };
}

export default function AnimatedElement({ content, x, y, fontSize = "2rem", animations, className, theme }: Props) {
  const { animate, transition } = buildAnimateProps(animations);

  return (
    <motion.div
      className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none z-20 ${className || ""}`}
      style={{ left: x, top: y, fontSize }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, ...animate }}
      transition={{ duration: 0.4, ...transition }}
    >
      {content}
    </motion.div>
  );
}
