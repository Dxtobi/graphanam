import { motion } from "motion/react";
import type { HeadingElementSchema } from "../../types.ts";
import type { z } from "zod";

type Props = z.infer<typeof HeadingElementSchema> & { theme?: string };

export default function HeadingElement({ text, level = "h1", alignment = "center", gradient, className, theme }: Props) {
  const Tag = level === "h1" ? "h1" : level === "h2" ? "h2" : "h3";

  const sizeClass = level === "h1" ? "text-4xl md:text-5xl lg:text-6xl"
    : level === "h2" ? "text-3xl md:text-4xl"
    : "text-2xl md:text-3xl";

  const alignClass = alignment === "center" ? "text-center"
    : alignment === "right" ? "text-right"
    : "text-left";

  const colorClass = gradient
    ? `text-transparent bg-clip-text bg-gradient-to-r ${gradient}`
    : "text-slate-100";

  return (
    <motion.div
      className={`${alignClass} ${className || ""}`}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Tag className={`${sizeClass} font-display font-bold leading-tight ${colorClass}`}>
        {text}
      </Tag>
    </motion.div>
  );
}
