import { motion } from "motion/react";
import { Image as ImageIcon } from "lucide-react";
import type { ImageElementSchema } from "../../types.ts";
import type { z } from "zod";

type Props = z.infer<typeof ImageElementSchema> & {
  theme?: string;
  resolvedSrc?: string;  // set by ImageUploadPrompt after user uploads
};

const roundedMap = { none: "", sm: "rounded-sm", md: "rounded-md", lg: "rounded-lg", full: "rounded-full" };

export default function ImageElement({ src, alt = "Image", width, height, rounded = "md", shadow, className, resolvedSrc }: Props) {
  const isPrompt = src.startsWith("prompt://");
  const displaySrc = resolvedSrc || (isPrompt ? "" : src);

  if (!displaySrc) {
    return (
      <motion.div
        className={`flex items-center justify-center bg-surface border-2 border-dashed border-border-subtle p-8 ${roundedMap[rounded]} ${className || ""}`}
        style={{ width: width || "200px", height: height || "200px" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="text-center text-slate-500">
          <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-xs font-mono">{isPrompt ? `📷 ${src.replace("prompt://", "")}` : "Image placeholder"}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`overflow-hidden ${roundedMap[rounded]} ${shadow ? "shadow-xl" : ""} ${className || ""}`}
      style={{ width: width || "auto", height: height || "auto" }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <img
        src={displaySrc}
        alt={alt}
        className="w-full h-full object-cover"
        loading="lazy"
      />
    </motion.div>
  );
}
