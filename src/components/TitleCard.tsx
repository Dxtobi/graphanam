import { motion } from "motion/react";

interface TitleCardProps {
  heading: string;
  subheading?: string;
  alignment?: "left" | "center" | "right";
  bgGradient?: string;
  theme?: "dark_minimal" | "cyberpunk" | "gruvbox";
}

export default function TitleCard({
  heading,
  subheading,
  alignment = "center",
  bgGradient,
  theme = "dark_minimal",
}: TitleCardProps) {
  // Theme specific styles
  const getThemeStyles = () => {
    switch (theme) {
      case "cyberpunk":
        return {
          cardBg: "bg-[#0a0616]",
          textHeading: "text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-500 via-pink-500 to-cyan-400 font-display font-extrabold tracking-wider",
          textSub: "text-cyan-400 font-mono text-sm tracking-widest uppercase",
          border: "border-fuchsia-500/20",
          defaultGrad: "from-[#08020f] via-[#1a052e] to-[#010103]"
        };
      case "gruvbox":
        return {
          cardBg: "bg-[#282828]",
          textHeading: "text-[#fe8019] font-sans font-bold",
          textSub: "text-[#a89984] font-mono text-sm",
          border: "border-[#3c3836]",
          defaultGrad: "from-[#1d2021] via-[#282828] to-[#1d2021]"
        };
      default: // dark_minimal
        return {
          cardBg: "bg-surface",
          textHeading: "text-slate-100 font-display font-semibold tracking-tight",
          textSub: "text-accent font-mono text-xs uppercase tracking-widest font-bold",
          border: "border-border-subtle",
          defaultGrad: "from-[#050505] via-surface to-[#050505]"
        };
    }
  };

  const themeStyles = getThemeStyles();
  const activeGradient = bgGradient || themeStyles.defaultGrad;

  const alignClass = 
    alignment === "left" ? "text-left items-start" : 
    alignment === "right" ? "text-right items-end" : 
    "text-center items-center";

  return (
    <div className={`relative w-full h-full flex flex-col justify-center p-12 bg-gradient-to-b ${activeGradient} overflow-hidden rounded-xl border ${themeStyles.border} shadow-2xl`}>
      {/* Decorative Grid Overlay for premium feel */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Futuristic floating circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-accent/5 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl" />

      <motion.div 
        className={`z-10 flex flex-col ${alignClass} space-y-4 max-w-4xl mx-auto`}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {subheading && (
          <motion.span 
            className={themeStyles.textSub}
            initial={{ opacity: 0, tracking: "0.1em" }}
            animate={{ opacity: 0.9, tracking: "0.2em" }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            {subheading}
          </motion.span>
        )}

        <motion.h1 
          className={`text-4xl md:text-5xl lg:text-6xl ${themeStyles.textHeading} leading-tight`}
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, duration: 0.8, type: "spring", stiffness: 100 }}
        >
          {heading}
        </motion.h1>

        {/* Dynamic visual underline line ornament */}
        <motion.div 
          className={`h-[2px] w-24 bg-gradient-to-r ${
            theme === "cyberpunk" ? "from-fuchsia-500 to-cyan-500" :
            theme === "gruvbox" ? "from-[#fe8019] to-[#fabd2f]" :
            "from-accent to-emerald-400"
          } rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: 96 }}
          transition={{ delay: 0.4, duration: 0.8, ease: "easeInOut" }}
        />
      </motion.div>
    </div>
  );
}
