import { motion } from "motion/react";
import { RefreshCw, ArrowRight, Layers, Globe, Clock } from "lucide-react";

interface EventLoopProps {
  callStack: string[];
  webApis: string[];
  callbackQueue: string[];
  activeComponent?: "callStack" | "webApis" | "callbackQueue" | "eventLoop" | "none";
  phaseDescription?: string;
  theme?: "dark_minimal" | "cyberpunk" | "gruvbox";
}

export default function EventLoop({
  callStack,
  webApis,
  callbackQueue,
  activeComponent = "none",
  phaseDescription = "Event loop is checking queue...",
  theme = "dark_minimal",
}: EventLoopProps) {
  const getThemeStyles = () => {
    switch (theme) {
      case "cyberpunk":
        return {
          containerBg: "bg-[#0a0515]/60 border-fuchsia-500/20",
          loopText: "text-fuchsia-400 font-mono",
          spotlightBg: "shadow-[0_0_20px_rgba(240,46,170,0.15)] border-fuchsia-500",
          nodeBg: "bg-[#14082c] border-fuchsia-500/40 text-fuchsia-300",
          activeNodeBg: "bg-[#29004d] border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.2)]",
          spinningColor: "text-fuchsia-500",
        };
      case "gruvbox":
        return {
          containerBg: "bg-[#1d2021]/60 border-[#3c3836]",
          loopText: "text-[#fe8019] font-mono",
          spotlightBg: "shadow-[0_0_15px_rgba(254,128,25,0.15)] border-[#fabd2f]",
          nodeBg: "bg-[#282828] border-[#504945] text-[#ebdbb2]",
          activeNodeBg: "bg-[#d65d0e] border-[#fabd2f] text-[#fbf1c7]",
          spinningColor: "text-[#fe8019]",
        };
      default: // dark_minimal
        return {
          containerBg: "bg-surface border-border-subtle",
          loopText: "text-accent font-mono",
          spotlightBg: "shadow-[0_0_25px_rgba(16,185,129,0.15)] border-accent",
          nodeBg: "bg-dark-bg border-border-subtle text-slate-300",
          activeNodeBg: "bg-accent/15 border-accent text-accent",
          spinningColor: "text-accent",
        };
    }
  };

  const styles = getThemeStyles();

  return (
    <div className={`relative flex flex-col w-full h-full p-6 rounded-xl border ${styles.containerBg} shadow-2xl overflow-hidden`}>
      {/* Background visual detail */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808003_1px,transparent_1px),linear-gradient(to_bottom,#80808003_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

      {/* Header section */}
      <div className="flex items-center justify-between mb-4 z-10 border-b border-inherit pb-3">
        <div className="flex flex-col">
          <span className={`text-xs font-mono font-bold uppercase tracking-wider ${styles.loopText}`}>
            Thread Synchronization
          </span>
          <h3 className="text-lg font-semibold text-slate-200 font-display">
            Concurrency Loop Engine
          </h3>
        </div>

        {/* Live Subtitle HUD */}
        {phaseDescription && (
          <div className="text-xs bg-dark-bg/80 px-3 py-1.5 rounded-lg border border-border-subtle text-zinc-400 max-w-sm text-right">
            <span className="text-[10px] uppercase font-bold text-zinc-500 block">Status Monitor</span>
            {phaseDescription}
          </div>
        )}
      </div>

      {/* Diagram Grid */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch relative z-10">
        
        {/* Call Stack Box */}
        <div className={`flex flex-col p-4 rounded-lg border transition-all duration-300 ${
          activeComponent === "callStack" ? styles.spotlightBg : "bg-dark-bg/40 border-border-subtle"
        }`}>
          <div className="flex items-center space-x-2 mb-3 border-b border-slate-900/40 pb-2">
            <Layers className="w-4 h-4 text-rose-400" />
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Call Stack</h4>
          </div>
          <div className="flex-1 flex flex-col justify-end space-y-1.5 min-h-[140px]">
            {callStack.length === 0 ? (
              <span className="text-center text-[10px] font-mono text-zinc-600 py-6">(Empty)</span>
            ) : (
              callStack.map((frame, i) => (
                <motion.div
                  key={`${frame}-${i}`}
                  initial={{ opacity: 0, scale: 0.95, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className={`text-xs px-2.5 py-1.5 rounded border text-center font-mono ${
                    activeComponent === "callStack" ? styles.activeNodeBg : styles.nodeBg
                  }`}
                >
                  {frame}()
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Circular Event Loop Center column */}
        <div className="flex flex-col items-center justify-center relative p-2">
          {/* Custom SVG flow lines */}
          <div className="absolute inset-0 pointer-events-none hidden md:block">
            <svg className="w-full h-full opacity-30">
              {/* Stack to Web APIs */}
              <path d="M 60,70 Q 150,30 200,70" fill="none" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="4 4" />
              {/* Web APIs to Queue */}
              <path d="M 240,110 Q 220,180 150,180" fill="none" stroke="#ec4899" strokeWidth="1.5" strokeDasharray="4 4" />
              {/* Queue back to Stack */}
              <path d="M 60,180 Q 20,150 40,110" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="4 4" />
            </svg>
          </div>

          <div className={`relative flex flex-col items-center p-6 rounded-full border-2 ${
            activeComponent === "eventLoop" ? styles.spotlightBg : "border-border-subtle bg-dark-bg/60"
          }`}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
              className={`w-16 h-16 rounded-full border-2 border-dashed flex items-center justify-center ${styles.spinningColor}`}
            >
              <RefreshCw className="w-8 h-8" />
            </motion.div>

            <span className="text-[10px] font-bold tracking-widest uppercase text-zinc-500 mt-3 font-mono">
              Event Loop
            </span>
          </div>

          <div className="flex items-center space-x-1 mt-4 text-zinc-500">
            <span className="text-[10px] font-mono">FLOW: STACK ➔ APIs ➔ QUEUE</span>
          </div>
        </div>

        {/* Web APIs Box */}
        <div className={`flex flex-col p-4 rounded-lg border transition-all duration-300 ${
          activeComponent === "webApis" ? styles.spotlightBg : "bg-dark-bg/40 border-border-subtle"
        }`}>
          <div className="flex items-center space-x-2 mb-3 border-b border-slate-900/40 pb-2">
            <Globe className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Web APIs</h4>
          </div>
          <div className="flex-1 flex flex-col justify-start space-y-1.5 min-h-[140px]">
            {webApis.length === 0 ? (
              <span className="text-center text-[10px] font-mono text-zinc-600 py-6">(No background tasks)</span>
            ) : (
              webApis.map((task, i) => (
                <motion.div
                  key={`${task}-${i}`}
                  initial={{ opacity: 0, scale: 0.95, x: 5 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  className={`text-xs px-2.5 py-1.5 rounded border text-left font-mono flex items-center justify-between ${
                    activeComponent === "webApis" ? styles.activeNodeBg : styles.nodeBg
                  }`}
                >
                  <span>{task}</span>
                  <Clock className="w-3 h-3 text-zinc-500 animate-pulse" />
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row callback Queue */}
      <div className={`mt-4 p-4 rounded-lg border transition-all duration-300 relative z-10 ${
        activeComponent === "callbackQueue" ? styles.spotlightBg : "bg-dark-bg/40 border-border-subtle"
      }`}>
        <div className="flex items-center space-x-2 mb-3 border-b border-slate-900/40 pb-2">
          <Clock className="w-4 h-4 text-pink-400" />
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Callback Task Queue</h4>
        </div>
        <div className="flex items-center space-x-3 overflow-x-auto py-1 min-h-[50px]">
          {callbackQueue.length === 0 ? (
            <span className="text-[10px] font-mono text-zinc-600 w-full text-center">(No waiting callbacks)</span>
          ) : (
            callbackQueue.map((cb, i) => (
              <div key={`${cb}-${i}`} className="flex items-center space-x-2 shrink-0">
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`text-xs px-3 py-1.5 rounded border font-mono ${
                    activeComponent === "callbackQueue" ? styles.activeNodeBg : styles.nodeBg
                  }`}
                >
                  {cb}()
                </motion.div>
                {i < callbackQueue.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-slate-700" />}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
