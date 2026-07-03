import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Image, Upload, X, Check, AlertCircle } from "lucide-react";

interface ImagePrompt {
  sceneId: string;
  elementId: string | undefined;
  prompt: string;
}

interface ImageUploadPromptProps {
  prompts: ImagePrompt[];
  onComplete: (resolved: Record<string, string>) => void;
  onCancel: () => void;
}

export default function ImageUploadPrompt({ prompts, onComplete, onCancel }: ImageUploadPromptProps) {
  const [resolved, setResolved] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleFile = (prompt: string, file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrors(prev => ({ ...prev, [prompt]: "Please select an image file." }));
      return;
    }
    setErrors(prev => {
      const next = { ...prev };
      delete next[prompt];
      return next;
    });
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setResolved(prev => ({ ...prev, [`prompt://${prompt}`]: dataUrl }));
    };
    reader.readAsDataURL(file);
  };

  const allResolved = prompts.every(p => resolved[`prompt://${p.prompt}`]);
  const hasImagePrompts = prompts.length > 0;

  if (!hasImagePrompts) {
    onComplete({});
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-surface border border-border-subtle rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Image className="w-5 h-5 text-accent" />
            <h3 className="text-sm font-bold text-slate-200 font-display">Images Required</h3>
          </div>
          <button onClick={onCancel} className="text-slate-500 hover:text-slate-300 bg-none border-none cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-4 leading-relaxed">
          This animation references {prompts.length} image{prompts.length > 1 ? "s" : ""}. Please upload each one to continue.
        </p>

        <div className="space-y-3">
          {prompts.map((p) => {
            const key = `prompt://${p.prompt}`;
            const done = !!resolved[key];
            const err = errors[p.prompt];

            return (
              <div key={p.prompt} className="bg-dark-bg border border-border-subtle rounded-xl p-3 space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1 pr-2">
                    <span className="text-xs text-slate-400 font-mono block leading-relaxed">
                      🖼️ {p.prompt}
                    </span>
                    <span className="text-[10px] text-zinc-600 font-mono">Scene: {p.sceneId}</span>
                  </div>
                  {done ? (
                    <Check className="w-5 h-5 text-accent shrink-0" />
                  ) : (
                    <button
                      onClick={() => fileInputRefs.current[p.prompt]?.click()}
                      className="shrink-0 bg-accent/10 hover:bg-accent/20 border border-accent/20 rounded-lg p-2 text-accent cursor-pointer"
                      title="Upload image"
                    >
                      <Upload className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {done && resolved[key] && (
                  <img src={resolved[key]} alt={p.prompt} className="w-full h-24 object-cover rounded-lg" />
                )}
                {err && (
                  <div className="flex items-center space-x-1 text-rose-400 text-[10px]">
                    <AlertCircle className="w-3 h-3" />
                    <span>{err}</span>
                  </div>
                )}
                <input
                  ref={ref => { fileInputRefs.current[p.prompt] = ref; }}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(p.prompt, file);
                  }}
                />
              </div>
            );
          })}
        </div>

        <div className="flex space-x-2 mt-5 pt-4 border-t border-border-subtle">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 border border-border-subtle rounded-lg text-xs text-slate-400 hover:text-slate-200 bg-dark-bg cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => onComplete(resolved)}
            disabled={!allResolved}
            className="flex-1 py-2.5 bg-accent hover:bg-emerald-400 disabled:bg-slate-800 disabled:cursor-not-allowed text-black font-semibold text-xs rounded-lg cursor-pointer disabled:text-slate-500"
          >
            {allResolved ? "Apply Images & Continue" : `Upload all images (${Object.keys(resolved).length}/${prompts.length})`}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
