import { motion } from "motion/react";
import { Check, Circle, ArrowRight } from "lucide-react";
import type { ListElementSchema } from "../../types.ts";
import type { z } from "zod";
type Props = z.infer<typeof ListElementSchema> & { theme?: string };

export default function ListElement({ items, style = "bullet", icon, className }: Props) {

  const IconComponent = style === "check" ? Check : style === "icon" ? null : Circle;

  return (
    <ul className={`space-y-2 ${className || ""}`}>
      {items.map((item, i) => (
        <motion.li
          key={i}
          className="flex items-start space-x-2 text-slate-300 text-sm leading-relaxed"
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.15, duration: 0.4 }}
        >
          {style === "icon" && icon ? (
            <span className="shrink-0 text-lg mt-0.5">{icon}</span>
          ) : IconComponent ? (
            <IconComponent className="w-4 h-4 mt-0.5 shrink-0 text-accent" />
          ) : (
            <span className="shrink-0 text-accent">•</span>
          )}
          <span>{item}</span>
        </motion.li>
      ))}
    </ul>
  );
}
