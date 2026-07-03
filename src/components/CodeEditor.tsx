import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

interface CodeEditorProps {
  code: string;
  language?: string;
  highlightedLines?: number[];
  fileName?: string;
  scrollOffset?: number;
  theme?: "dark_minimal" | "cyberpunk" | "gruvbox";
}

// Custom lightweight syntax highlighters for fast, reliable, bundle-free coloring
const highlightToken = (text: string, lang: string = "typescript") => {
  if (!text) return text;
  
  // Basic escaping
  const escapeHtml = (str: string) => {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  };

  const escaped = escapeHtml(text);

  // Match comments, strings, keywords, functions, types, and numbers in a single pass (alternation)
  // to prevent regexes from matching inside previously injected HTML span attributes (like "text-pink-400")
  const combinedRegex = /(\/\/.*|#.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b(?:const|let|var|function|return|import|export|from|class|extends|new|true|false|null|undefined|if|else|for|while|async|await|try|catch|finally|throw|typeof|instanceof|def|elif|in|is|not|and|or|except|as|with|lambda|True|False|None|INSERT|INTO|VALUES|CONFLICT|DO|UPDATE|SET|WHERE|SELECT|FROM|DELETE|CREATE|TABLE|EXCLUDED|insert|into|values|conflict|do|update|set|where|select|from|delete|create|table|excluded)\b)|(\b(?:print|len|range|str|int|float|dict|list|set|tuple|\w+)(?=\s*\())|(\b[A-Z]\w*\b)|(\b\d+\b)/g;

  return escaped.replace(combinedRegex, (match, p1, p2, p3, p4, p5, p6) => {
    if (p1) return `<span class="text-zinc-500 italic">${p1}</span>`; // comments
    if (p2) return `<span class="text-emerald-400">${p2}</span>`; // strings
    if (p3) return `<span class="text-pink-400 font-semibold">${p3}</span>`; // keywords
    if (p4) return `<span class="text-blue-400">${p4}</span>`; // functions
    if (p5) return `<span class="text-yellow-300">${p5}</span>`; // types/classes
    if (p6) return `<span class="text-amber-400">${p6}</span>`; // numbers
    return match;
  });
};

export default function CodeEditor({
  code,
  language = "typescript",
  highlightedLines = [],
  fileName = "index.ts",
  scrollOffset = 0,
  theme = "dark_minimal",
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto scroll to first highlighted line
  useEffect(() => {
    if (highlightedLines.length > 0 && containerRef.current) {
      const firstLineNum = Math.min(...highlightedLines);
      const lineElement = containerRef.current.querySelector(`[data-line-number="${firstLineNum}"]`);
      if (lineElement) {
        lineElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  }, [highlightedLines]);

  const getThemeStyles = () => {
    switch (theme) {
      case "cyberpunk":
        return {
          windowBg: "bg-[#0b0318]/90 border-fuchsia-500/30",
          titleBarBg: "bg-[#14082c]",
          tabActive: "bg-[#1b0b3b] text-fuchsia-400 border-b-2 border-fuchsia-500",
          tabInactive: "bg-[#0b0318] text-zinc-500",
          codeArea: "bg-[#05010b]",
          highlightBg: "bg-fuchsia-500/15 border-l-2 border-fuchsia-400",
          gutterText: "text-purple-600",
        };
      case "gruvbox":
        return {
          windowBg: "bg-[#282828] border-[#3c3836]",
          titleBarBg: "bg-[#1d2021]",
          tabActive: "bg-[#282828] text-[#fe8019] border-t-2 border-[#fe8019]",
          tabInactive: "bg-[#1d2021] text-[#a89984]",
          codeArea: "bg-[#282828]",
          highlightBg: "bg-[#3c3836] border-l-2 border-[#fabd2f]",
          gutterText: "text-[#665c54]",
        };
      default: // dark_minimal
        return {
          windowBg: "bg-surface border-border-subtle",
          titleBarBg: "bg-[#050505]",
          tabActive: "bg-surface text-accent border-b-2 border-accent font-semibold",
          tabInactive: "bg-[#050505] text-slate-500",
          codeArea: "bg-[#050505]",
          highlightBg: "bg-accent/10 border-l-2 border-accent",
          gutterText: "text-zinc-600",
        };
    }
  };

  const styles = getThemeStyles();
  const lines = code.split("\n");

  return (
    <div className={`flex flex-col w-full h-full rounded-xl border ${styles.windowBg} overflow-hidden shadow-2xl font-mono text-sm`}>
      {/* Title/Window Bar */}
      <div className={`flex items-center justify-between px-4 py-3 ${styles.titleBarBg} select-none border-b border-inherit`}>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-rose-500/80" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
        </div>

        {/* Tab Header */}
        <div className="flex items-center space-x-1 overflow-x-auto text-xs max-w-md absolute left-24">
          <div className={`px-4 py-1.5 rounded-t-md font-medium flex items-center space-x-2 ${styles.tabActive}`}>
            <span className="w-2 h-2 rounded-full bg-indigo-400/60" />
            <span>{fileName}</span>
          </div>
        </div>

        <div className="text-xs text-zinc-500 font-medium">
          {language.toUpperCase()}
        </div>
      </div>

      {/* Editor Content Panel */}
      <div 
        ref={containerRef}
        className={`flex-1 p-4 overflow-y-auto ${styles.codeArea} scroll-smooth`}
      >
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((lineText, idx) => {
              const lineNum = idx + 1;
              const isHighlighted = highlightedLines.includes(lineNum);
              const highlightedMarkup = highlightToken(lineText, language);

              return (
                <motion.tr 
                  key={idx}
                  data-line-number={lineNum}
                  className={`group relative ${isHighlighted ? styles.highlightBg : "hover:bg-slate-900/10"}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.02, duration: 0.3 }}
                >
                  {/* Line Number Gutter */}
                  <td className={`w-10 text-right pr-4 select-none ${styles.gutterText} border-r border-slate-900/30 text-xs`}>
                    {lineNum}
                  </td>

                  {/* Code Line Content */}
                  <td className="pl-4 py-0.5 whitespace-pre pr-4 text-slate-300">
                    {/* Glowing highlight indicator */}
                    {isHighlighted && (
                      <motion.div 
                        className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-accent to-emerald-400"
                        layoutId="activeLineGlow"
                      />
                    )}
                    <span 
                      dangerouslySetInnerHTML={{ __html: highlightedMarkup || " " }}
                    />
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
