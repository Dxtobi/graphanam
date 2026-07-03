import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft } from "lucide-react";

interface CallStackProps {
  items: string[];
  activeItem?: string;
  action?: "push" | "pop" | "none";
  theme?: "dark_minimal" | "cyberpunk" | "gruvbox";
}

export default function CallStack({
  items,
  activeItem,
  action = "none",
  theme = "dark_minimal",
}: CallStackProps) {
  const getThemeStyles = () => {
    switch (theme) {
      case "cyberpunk":
        return {
          containerBg: "bg-[#0b0318]/40 border-fuchsia-500/20",
          heading: "text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-cyan-400",
          stackFrame: "bg-gradient-to-r from-[#14082c] to-[#1c023d] border-fuchsia-500/30 text-fuchsia-300",
          activeFrame: "from-[#29004d] to-[#4c0080] border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.2)]",
          indicatorText: "text-cyan-400",
          rim: "border-fuchsia-500/30",
        };
      case "gruvbox":
        return {
          containerBg: "bg-[#1d2021]/60 border-[#3c3836]",
          heading: "text-[#fe8019]",
          stackFrame: "bg-[#282828] border-[#504945] text-[#ebdbb2]",
          activeFrame: "bg-[#d65d0e] border-[#fabd2f] text-[#fbf1c7]",
          indicatorText: "text-[#fabd2f]",
          rim: "border-[#3c3836]",
        };
      default: // dark_minimal
        return {
          containerBg: "bg-surface border-border-subtle",
          heading: "text-accent",
          stackFrame: "bg-dark-bg border-border-subtle text-slate-300",
          activeFrame: "bg-accent/15 border-accent text-accent shadow-[0_0_15px_rgba(16,185,129,0.15)]",
          indicatorText: "text-accent",
          rim: "border-border-subtle",
        };
    }
  };

  const styles = getThemeStyles();

  // Reverse list to show stack growing upwards (bottom element at index 0)
  const renderedItems = [...items].reverse();

  return (
    <div className={`relative flex flex-col w-full h-full p-6 rounded-xl border ${styles.containerBg} shadow-2xl overflow-hidden`}>
      {/* Visual background accents */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e1e24_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-4 z-10 border-b border-inherit pb-3">
        <div className="flex flex-col">
          <span className={`text-xs font-mono font-bold uppercase tracking-wider ${styles.heading}`}>
            Runtime Diagnostics
          </span>
          <h3 className="text-lg font-semibold text-slate-200 font-display">
            Call Stack View
          </h3>
        </div>
        
        {action !== "none" && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            key={action}
            className={`text-xs font-mono px-2 py-1 rounded border capitalize ${
              action === "push" 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                : "bg-rose-500/10 border-rose-500/20 text-rose-400"
            }`}
          >
            {action === "push" ? "PUSH Event" : "POP Event"}
          </motion.div>
        )}
      </div>

      {/* Stack Glass container */}
      <div className="flex-1 flex flex-col justify-end relative rounded-lg border border-dashed border-border-subtle p-4 bg-white/[0.02] min-h-[250px] z-10">
        
        {/* Top of Stack Indicator label */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] font-mono text-zinc-500 uppercase tracking-widest bg-dark-bg/80 px-2 py-0.5 rounded border border-border-subtle">
          Top of Stack
        </div>

        {/* Stack frame elements layout */}
        <div className="flex flex-col-reverse gap-2 overflow-y-auto max-h-[300px] pr-2">
          <AnimatePresence initial={false}>
            {items.length === 0 ? (
              <motion.div 
                key="empty"
                className="text-center py-12 text-sm text-zinc-500 font-mono italic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                ( Stack is currently empty )
              </motion.div>
            ) : (
              items.map((item, index) => {
                const isTop = index === items.length - 1;
                const isActive = item === activeItem || (isTop && !activeItem);
                
                return (
                  <motion.div
                    key={`${item}-${index}`}
                    layout
                    initial={{ opacity: 0, y: -40, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 40, scale: 0.9, transition: { duration: 0.2 } }}
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    className={`relative flex items-center justify-between p-3.5 rounded-lg border font-mono font-medium text-sm ${
                      isActive ? styles.activeFrame : styles.stackFrame
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-zinc-500">[{index}]</span>
                      <span>{item}()</span>
                    </div>

                    {isActive && (
                      <motion.div 
                        className="flex items-center space-x-1 text-xs"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        <span className={`text-[10px] font-bold uppercase tracking-wide ${styles.indicatorText}`}>
                          ACTIVE
                        </span>
                        <ArrowLeft className={`w-4 h-4 animate-pulse ${styles.indicatorText}`} />
                      </motion.div>
                    )}
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

        {/* Base of Stack marker */}
        <div className="mt-2 text-center text-[10px] font-mono text-zinc-600 uppercase tracking-widest border-t border-border-subtle pt-2">
          Memory Boundary
        </div>
      </div>
    </div>
  );
}
