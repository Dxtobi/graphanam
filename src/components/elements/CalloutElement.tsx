import { motion } from "motion/react";
import { Lightbulb, AlertTriangle, Info, Star } from "lucide-react";
import type { CalloutElementSchema } from "../../types.ts";
import type { z } from "zod";

type Props = z.infer<typeof CalloutElementSchema> & { theme?: string };

const variantStyles: Record<string, string> = {
  info: "bg-blue-500/10 border-blue-500/20 text-blue-300",
  warning: "bg-amber-500/10 border-amber-500/20 text-amber-300",
  highlight: "bg-accent/10 border-accent/20 text-accent",
  tip: "bg-emerald-500/10 border-emerald-500/20 text-emerald-300",
};

const variantIcons: Record<string, any> = {
  info: Info,
  warning: AlertTriangle,
  highlight: Star,
  tip: Lightbulb,
};

export default function CalloutElement({ text, variant = "highlight", icon, className }: Props) {
  const Icon = variantIcons[variant];
  return (
    <motion.div
      className={`flex items-start space-x-3 p-4 rounded-xl border ${variantStyles[variant]} ${className || ""}`}
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      {icon ? (
        <span className="text-xl shrink-0">{icon}</span>
      ) : (
        <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      )}
      <p className="text-sm leading-relaxed">{text}</p>
    </motion.div>
  );
}
