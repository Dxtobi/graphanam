import { motion } from "motion/react";
import type { NodeElementSchema } from "../../types.ts";
import type { z } from "zod";

type Props = z.infer<typeof NodeElementSchema> & { theme?: string };

const sizeMap = {
  sm: { box: "w-16 h-16", text: "text-xs", icon: "text-xl" },
  md: { box: "w-24 h-24", text: "text-sm", icon: "text-3xl" },
  lg: { box: "w-32 h-32", text: "text-base", icon: "text-4xl" },
};

export default function NodeElement({ label, icon, x, y, size = "md", color, borderColor, borderWidth, borderRadius, bgColor, pulse, className, theme }: Props) {
  const sz = sizeMap[size];

  return (
    <motion.div
      className={`absolute flex flex-col items-center justify-center -translate-x-1/2 -translate-y-1/2 ${className || ""}`}
      style={{ left: x, top: y }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: "spring" }}
    >
      <motion.div
        className={`${sz.box} flex items-center justify-center backdrop-blur shadow-lg`}
        style={{
          borderColor: borderColor || color || "rgba(255,255,255,0.15)",
          borderWidth: borderWidth || "2px",
          borderStyle: "solid",
          borderRadius: borderRadius || "1rem",
          backgroundColor: bgColor || "rgba(0,0,0,0.4)",
        }}
        animate={pulse ? { scale: [1, 1.05, 1] } : {}}
        transition={pulse ? { repeat: Infinity, duration: 2, ease: "easeInOut" } : {}}
      >
        {icon && <span className={sz.icon}>{icon}</span>}
      </motion.div>
      <span className={`mt-2 font-mono font-medium text-slate-300 ${sz.text} text-center max-w-[120px] leading-tight`}>
        {label}
      </span>
    </motion.div>
  );
}
