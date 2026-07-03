import { motion } from "motion/react";
import type { CodeElementSchema } from "../../types.ts";
import type { z } from "zod";

type Props = z.infer<typeof CodeElementSchema> & { theme?: string };

function highlightToken(text: string) {
  if (!text) return text;
  const escapeHtml = (str: string) => str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const escaped = escapeHtml(text);
  const regex = /(\/\/.*|#.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b(?:const|let|var|function|return|import|export|from|class|extends|new|true|false|null|undefined|if|else|for|while|async|await|try|catch|throw)\b)|(\b\w+(?=\s*\())|(\b[A-Z]\w*\b)|(\b\d+\b)/g;
  return escaped.replace(regex, (fullMatch: string, p1: string, p2: string, p3: string, p4: string, p5: string, p6: string) => {
    if (p1) return `<span class="text-zinc-500 italic">${p1}</span>`;
    if (p2) return `<span class="text-emerald-400">${p2}</span>`;
    if (p3) return `<span class="text-pink-400 font-semibold">${p3}</span>`;
    if (p4) return `<span class="text-blue-400">${p4}</span>`;
    if (p5) return `<span class="text-yellow-300">${p5}</span>`;
    if (p6) return `<span class="text-amber-400">${p6}</span>`;
    return fullMatch;
  });
}

export default function CodeElement({ code, language = "typescript", highlightedLines = [], fileName, theme }: Props) {
  const lines = code.split("\n");
  return (
    <motion.div
      className="flex flex-col rounded-xl border border-border-subtle bg-[#050505] overflow-hidden shadow-2xl font-mono text-sm w-full"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between px-4 py-2 bg-[#0a0a0a] border-b border-border-subtle select-none">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-rose-500/80" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
        </div>
        {fileName && <span className="text-xs text-zinc-500">{fileName}</span>}
        <span className="text-xs text-zinc-600 uppercase">{language}</span>
      </div>
      <div className="flex-1 p-4 overflow-y-auto">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((lineText, idx) => {
              const lineNum = idx + 1;
              const isHighlighted = highlightedLines.includes(lineNum);
              return (
                <tr key={idx} className={`${isHighlighted ? "bg-accent/10 border-l-2 border-accent" : "hover:bg-white/5"}`}>
                  <td className="w-10 text-right pr-4 text-zinc-600 text-xs select-none border-r border-slate-900/30">{lineNum}</td>
                  <td className="pl-4 py-0.5 whitespace-pre text-slate-300">
                    <span dangerouslySetInnerHTML={{ __html: highlightToken(lineText) || " " }} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
