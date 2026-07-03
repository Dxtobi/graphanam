import { motion } from "motion/react";
import type { DividerElementSchema } from "../../types.ts";
import type { z } from "zod";

type Props = z.infer<typeof DividerElementSchema> & { theme?: string };

export default function DividerElement({ style = "line", className }: Props) {
  return (
    <motion.div
      className={`w-full ${className || ""}`}
      initial={{ opacity: 0, scaleX: 0 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={{ duration: 0.6 }}
    >
      {style === "line" && <div className="h-px bg-border-subtle w-full" />}
      {style === "dots" && (
        <div className="flex items-center justify-center space-x-2 py-1">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-600" />
          ))}
        </div>
      )}
      {style === "gradient" && <div className="h-px w-full bg-gradient-to-r from-transparent via-accent to-transparent" />}
    </motion.div>
  );
}
