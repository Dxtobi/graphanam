import { motion } from "motion/react";
import type { TextElementSchema } from "../../types.ts";
import type { z } from "zod";

type Props = z.infer<typeof TextElementSchema> & { theme?: string };

const fontSizeMap = { sm: "text-sm", base: "text-base", lg: "text-lg", xl: "text-xl", "2xl": "text-2xl" };

export default function TextElement({ text, fontSize = "base", alignment = "left", color, className }: Props) {
  return (
    <motion.p
      className={`leading-relaxed ${fontSizeMap[fontSize]} ${alignment === "center" ? "text-center" : alignment === "right" ? "text-right" : "text-left"} ${color || "text-slate-300"} ${className || ""}`}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {text}
    </motion.p>
  );
}
