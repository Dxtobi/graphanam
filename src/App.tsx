import React, { useState, useEffect, useRef, useCallback } from "react";
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Upload, 
  Download, 
  Settings, 
  Sliders, 
  Sparkles, 
  FileText, 
  Braces, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  VolumeX, 
  Video, 
  Info,
  ExternalLink,
  Smartphone,
  Tv,
  DollarSign,
  FolderOpen,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { VideoConfig, Scene, extractImagePrompts } from "./types.ts";
import { PRESETS } from "./presets.ts";
import deepseekDefault from "../deepseek_explainer.json";
import SceneRenderer from "./components/SceneRenderer.tsx";
import TemplateSchemaSpec from "./components/TemplateSchemaSpec.tsx";
import ProjectManager, { Project } from "./components/ProjectManager.tsx";
import SceneFormEditor from "./components/SceneFormEditor.tsx";
import ImageUploadPrompt from "./components/ImageUploadPrompt.tsx";

// Types for AI model/provider selection
interface ModelInfo {
  id: string;
  name: string;
  provider: string;
  free: boolean;
}

interface ProviderModels {
  provider: string;
  providerName: string;
  models: ModelInfo[];
}

export default function App() {
  // Config state - defaults to the beautiful JavaScript Lexical Closures preset
  const [config, setConfig] = useState<VideoConfig>(deepseekDefault as VideoConfig);
  const [jsonText, setJsonText] = useState<string>(JSON.stringify(PRESETS.closure, null, 2));

  // Project persistence states
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [resolution, setResolution] = useState<"1080p" | "720p">("1080p");

  // Soft Cost Awareness states
  const [apiCallCount, setApiCallCount] = useState<number>(0);

  // AI Provider & Model selection state
  const [aiProviders, setAiProviders] = useState<ProviderModels[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>("gemini");
  const [selectedModel, setSelectedModel] = useState<string>("gemini-2.5-flash");
  const [showModelPicker, setShowModelPicker] = useState<boolean>(false);
  const modelPickerRef = useRef<HTMLDivElement>(null);

  // Fetch available AI models on mount
  useEffect(() => {
    fetch("/api/ai-models")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.providers.length > 0) {
          setAiProviders(data.providers);
          const firstProvider = data.providers[0];
          setSelectedProvider(firstProvider.provider);
          if (firstProvider.models.length > 0) {
            setSelectedModel(firstProvider.models[0].id);
          }
        }
      })
      .catch((err) => console.warn("Failed to fetch AI models:", err));
  }, []);

  // Close model picker on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (modelPickerRef.current && !modelPickerRef.current.contains(e.target as Node)) {
        setShowModelPicker(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Script Drafting & Review states (FR-1.2)
  const [draftedScript, setDraftedScript] = useState<string>("");
  const [isDraftingScript, setIsDraftingScript] = useState<boolean>(false);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);

  const incrementCost = () => {
    setApiCallCount((prev) => prev + 1);
  };

  const estimatedCost = apiCallCount * 0.00015;

  // Simple copy to clipboard helper
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setSuccessMessage(`Config JSON copied to clipboard!`);
    setTimeout(() => setSuccessMessage(null), 2000);
  };

  // Player control states
  const [currentSceneIdx, setCurrentSceneIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [sceneElapsedTime, setSceneElapsedTime] = useState<number>(0); // in seconds
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [volumeMuted, setVolumeMuted] = useState<boolean>(true); // voiceover out of scope

  // Generation Panel input states
  const [activeInputTab, setActiveInputTab] = useState<"projects" | "prompt" | "script" | "json" | "docs">("projects");
  const [promptInput, setPromptInput] = useState<string>(
    "Explain how promises work under the hood in JavaScript, showing how they resolve asynchronously"
  );
  const [scriptInput, setScriptInput] = useState<string>(
    `Intro: Welcome to this brief guide on JS Closures.
First, we define a function named parent that encapsulates a local variable 'count' initialized to 0.
Next, parent returns a nested function named increment.
Normally, when parent finishes executing, its memory stack is destroyed.
However, because increment preserves a reference to parent's environment, a Closure is created, retaining 'count' in memory indefinitely!`
  );

  // Status & loading states
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Image prompt states
  const [resolvedImages, setResolvedImages] = useState<Record<string, string>>({});
  const [pendingImagePrompts, setPendingImagePrompts] = useState<ReturnType<typeof extractImagePrompts>>([]);

  // Export compiling states
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportLogs, setExportLogs] = useState<string[]>([]);
  const [exportedVideoUrl, setExportedVideoUrl] = useState<string | null>(null);
  const [renderMethod, setRenderMethod] = useState<"remotion" | "puppeteer">("remotion");

  // References
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const sceneIdxRef = useRef(currentSceneIdx);
  sceneIdxRef.current = currentSceneIdx;
  const hasScannedPromptsRef = useRef(false);
  const logsContainerRef = useRef<HTMLDivElement>(null);

  // Total duration helper
  const totalDuration = config.scenes.reduce((acc, scene) => acc + scene.duration, 0);
  
  // Calculate current global timestamp in timeline
  const getGlobalTime = () => {
    let acc = 0;
    for (let i = 0; i < currentSceneIdx; i++) {
      acc += config.scenes[i].duration;
    }
    return acc + sceneElapsedTime;
  };

  // Sync JSON text representation when config changes
  useEffect(() => {
    setJsonText(JSON.stringify(config, null, 2));
  }, [config]);

  // Scan for image prompts — only once per config load/apply, not on every edit
  useEffect(() => {
    if (hasScannedPromptsRef.current) return;
    const prompts = extractImagePrompts(config);
    if (prompts.length > 0) {
      setPendingImagePrompts(prompts);
      hasScannedPromptsRef.current = true;
    }
  }, [config]);

  // Handle auto-playing timeline sequence
  useEffect(() => {
    if (!isPlaying) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const frameRate = 10;
    const incrementValue = (1 / frameRate) * playbackSpeed;

    intervalRef.current = setInterval(() => {
      const idx = sceneIdxRef.current;
      const currentScene = config.scenes[idx];
      if (!currentScene) return;

      setSceneElapsedTime((prev) => {
        // Use fresh ref value inside functional updater
        const i = sceneIdxRef.current;
        const scene = config.scenes[i];
        if (!scene) return 0;

        if (prev + incrementValue >= scene.duration) {
          if (i < config.scenes.length - 1) {
            setCurrentSceneIdx(i + 1);
            return 0;
          } else {
            setIsPlaying(false);
            return scene.duration;
          }
        }
        return prev + incrementValue;
      });
    }, 1000 / frameRate);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, config, playbackSpeed]);

  // Scroll exporting logs container down automatically
  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [exportLogs]);

  // Jump to specific scene
  const handleJumpToScene = (idx: number) => {
    setCurrentSceneIdx(idx);
    setSceneElapsedTime(0);
    setIsPlaying(false);
  };

  // Scrub overall timeline progress bar
  const handleScrubTimeline = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetSeconds = parseFloat(e.target.value);
    let accumulatedTime = 0;
    
    for (let i = 0; i < config.scenes.length; i++) {
      const sceneDuration = config.scenes[i].duration;
      if (accumulatedTime + sceneDuration >= targetSeconds) {
        setCurrentSceneIdx(i);
        setSceneElapsedTime(targetSeconds - accumulatedTime);
        setIsPlaying(false);
        return;
      }
      accumulatedTime += sceneDuration;
    }

    // fallback: go to last frame
    setCurrentSceneIdx(config.scenes.length - 1);
    setSceneElapsedTime(config.scenes[config.scenes.length - 1].duration);
    setIsPlaying(false);
  };

  // Preset selectors
  const loadPreset = (presetKey: string) => {
    const selected = PRESETS[presetKey];
    if (selected) {
      setConfig(selected);
      setCurrentSceneIdx(0);
      setSceneElapsedTime(0);
      setIsPlaying(false);
      setErrorMessage(null);
      setSuccessMessage(`Preset "${selected.title}" loaded successfully!`);
      setTimeout(() => setSuccessMessage(null), 3000);
    }
  };

  // Download the compiled narrative script as a separate TXT file
  const handleExportScriptAsTxt = () => {
    const scriptContent = config.scenes.map((scene, idx) => {
      return `Scene ${idx + 1}: ${scene.title} (${scene.duration} seconds)\n--------------------------------------------------\nNarrative Narration:\n${scene.description || "No script for this scene."}\n\n`;
    }).join("\n");
    
    const blob = new Blob([`TECHNICAL NARRATIVE SCRIPT: ${config.title}\n==================================================\n\n${scriptContent}`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${config.title.toLowerCase().replace(/\s+/g, "_")}_script.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setSuccessMessage(`Narrative script exported successfully as ${config.title.toLowerCase().replace(/\s+/g, "_")}_script.txt!`);
    setTimeout(() => setSuccessMessage(null), 3500);
  };

  // Client-side JSON Configuration Validator & applier (FR-1.3, FR-1.4)
  const handleApplyJsonConfig = async () => {
    try {
      setErrorMessage(null);
      const parsed = JSON.parse(jsonText);
      
      const response = await fetch("/api/validate-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });

      const resData = await response.json();
      if (response.ok && resData.valid) {
        hasScannedPromptsRef.current = false;
        setResolvedImages({});
        setConfig(resData.config);
        setCurrentSceneIdx(0);
        setSceneElapsedTime(0);
        setIsPlaying(false);
        setSuccessMessage("JSON Configuration applied and validated perfectly!");
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        const errorDetails = resData.errors
          ? resData.errors.map((e: any) => `${e.path}: ${e.message}`).join(" | ")
          : "Configuration does not match the Zod schema.";
        setErrorMessage(`Validation Failed: ${errorDetails}`);
      }
    } catch (err: any) {
      setErrorMessage(`JSON Parse Error: ${err.message}`);
    }
  };

  // Project Selection Handler
  const handleSelectProject = (project: Project) => {
    setActiveProject(project);
    if (project.config) {
      hasScannedPromptsRef.current = false;
      setResolvedImages({});
      setConfig(project.config);
    }
    if (project.script) {
      setScriptInput(project.script);
      setDraftedScript(project.script);
    }
    if (project.aspectRatio) {
      setAspectRatio(project.aspectRatio);
    }
    setCurrentSceneIdx(0);
    setSceneElapsedTime(0);
    setIsPlaying(false);
  };

  // Get current model display name
  const currentModelName = useCallback(() => {
    for (const p of aiProviders) {
      for (const m of p.models) {
        if (m.id === selectedModel) return m.name;
      }
    }
    return selectedModel;
  }, [aiProviders, selectedModel]);

  const getProviderDisplay = useCallback(() => {
    for (const p of aiProviders) {
      if (p.provider === selectedProvider) return p.providerName;
    }
    return selectedProvider;
  }, [aiProviders, selectedProvider]);

  // Step 1: Draft script narrative with AI (FR-1.2)
  const handleDraftScript = async () => {
    if (!promptInput.trim()) return;
    setIsDraftingScript(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    incrementCost();

    try {
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: promptInput,
          provider: selectedProvider,
          model: selectedModel,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setDraftedScript(data.script);
        setScriptInput(data.script);
        setActiveInputTab("script");
        setSuccessMessage(`${getProviderDisplay()} successfully drafted your narrative script! Please review and modify it in Step 2.`);
        setTimeout(() => setSuccessMessage(null), 4000);
      } else {
        setErrorMessage(data.error || "Failed to draft narrative script.");
      }
    } catch (err: any) {
      setErrorMessage(`Connection Error: ${err.message}`);
    } finally {
      setIsDraftingScript(false);
    }
  };

  // Handle AI Prompt Generation endpoint (FR-1.1)
  const handleGenerateFromPrompt = async () => {
    if (!promptInput.trim()) return;
    setIsGenerating(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    incrementCost();
    
    try {
      const response = await fetch("/api/generate-from-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: promptInput, 
          theme: config.theme,
          provider: selectedProvider,
          model: selectedModel,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setConfig(data.config);
        setCurrentSceneIdx(0);
        setSceneElapsedTime(0);
        setIsPlaying(false);
        setSuccessMessage(`${getProviderDisplay()} successfully generated video sequence: "${data.config.title}"!`);
        setTimeout(() => setSuccessMessage(null), 4000);
      } else {
        setErrorMessage(data.error || "Failed to generate video sequence from prompt.");
      }
    } catch (err: any) {
      setErrorMessage(`Connection Error: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle AI Script to Video Translation endpoint (FR-1.2)
  const handleGenerateFromScript = async () => {
    if (!scriptInput.trim()) return;
    setIsGenerating(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    incrementCost();

    try {
      const response = await fetch("/api/generate-from-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          script: scriptInput, 
          theme: config.theme,
          provider: selectedProvider,
          model: selectedModel,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setConfig(data.config);
        setCurrentSceneIdx(0);
        setSceneElapsedTime(0);
        setIsPlaying(false);
        setSuccessMessage(`${getProviderDisplay()} successfully translated script to validated layout: "${data.config.title}"!`);
        setTimeout(() => setSuccessMessage(null), 4000);
      } else {
        setErrorMessage(data.error || "Failed to convert script layout.");
      }
    } catch (err: any) {
      setErrorMessage(`Connection Error: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Trigger video render pipeline
  const handleTriggerExport = async () => {
    setIsExporting(true);
    setExportProgress(0);
    const method = renderMethod;
    setExportLogs([`✔ Initializing ${method === "remotion" ? "Remotion" : "Puppeteer"} render pipeline...`]);
    setExportedVideoUrl(null);

    // Smooth scroll down to compile logs
    setTimeout(() => {
      const logsElem = document.getElementById("compilation-engine-panel");
      if (logsElem) {
        logsElem.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 120);

    try {
      // Start the render
      const endpoint = method === "remotion" ? "/api/start-render" : "/api/start-render-puppeteer";
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await resp.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to start render");
      }

      // Connect to SSE for progress
      const eventSource = new EventSource(`/api/render-logs?renderId=${data.renderId}`);
      eventSource.onmessage = (event) => {
        try {
          const log = JSON.parse(event.data);
          setExportLogs((prev) => [...prev, log.message]);
          setExportProgress(log.progress);
        } catch (err) {
          console.error("Failed to parse log stream", err);
        }
      };

      eventSource.addEventListener("end", (event: MessageEvent) => {
        eventSource.close();
        try {
          const endData = JSON.parse(event.data);
          setExportedVideoUrl(endData.url || null);
        } catch {
          // fallback
        }
        setExportLogs((prev) => [...prev, "✔ [Export Manager] Video render complete!"]);
        setIsExporting(false);
        setSuccessMessage("🎬 Video export complete! Click Download MP4 to save.");
        setTimeout(() => setSuccessMessage(null), 5000);
        
        if (activeProject) {
          fetch(`/api/projects/${activeProject.id}`)
            .then(res => res.json())
            .then(p => { if (p.success) setActiveProject(p.project); })
            .catch(err => console.error("Error refreshing project renders:", err));
        }
      });

      eventSource.onerror = () => {
        eventSource.close();
        setExportLogs((prev) => [...prev, "⚠ Render stream disconnected"]);
        setIsExporting(false);
      };
    } catch (err: any) {
      setExportLogs((prev) => [...prev, `✖ Error: ${err.message}`]);
      setIsExporting(false);
    }
  };

  const activeScene = config.scenes[currentSceneIdx] || config.scenes[0];

  return (
    <div className="min-h-screen flex flex-col bg-dark-bg text-[#e2e8f0] font-sans antialiased">
      {/* Visual background atmospheric noise */}
      <div className="fixed top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.08),rgba(255,255,255,0))] pointer-events-none z-0" />

      {/* Header bar */}
      <header className="relative z-10 border-b border-border-subtle bg-surface/80 backdrop-blur-md px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shadow-lg shadow-accent/5">
            <Video className="w-5 h-5 text-accent" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest font-mono text-accent font-bold block">
              Programmatic Animation Engine
            </span>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-lg font-bold font-display tracking-tight text-slate-100 flex items-center space-x-1.5">
                <span>TechAnim</span>
                <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-surface border border-border-subtle text-slate-400">V1.0</span>
              </h1>
              {apiCallCount > 0 && (
                <div className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-accent/10 border border-accent/25 text-accent text-[10px] font-mono shadow-sm" title="AI Soft Cost Awareness metric">
                  <DollarSign className="w-3 h-3 text-accent" />
                  <span>AI Calls: {apiCallCount} (Est: ${estimatedCost.toFixed(5)})</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Model / Provider Picker */}
        <div className="relative" ref={modelPickerRef}>
          <button
            onClick={() => setShowModelPicker(!showModelPicker)}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 text-[11px] font-mono rounded-lg border border-accent/30 bg-accent/5 text-accent hover:bg-accent/10 transition cursor-pointer"
            title="Select AI model/provider"
          >
            <Sparkles className="w-3 h-3" />
            <span className="max-w-[120px] truncate">{currentModelName()}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {showModelPicker && (
            <div className="absolute right-0 top-full mt-1.5 w-72 bg-surface border border-border-subtle rounded-xl shadow-2xl z-50 max-h-80 overflow-y-auto p-2 space-y-1">
              {aiProviders.map((p) => (
                <div key={p.provider}>
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider px-2 py-1.5 font-semibold">
                    {p.providerName}
                  </div>
                  {p.models.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        setSelectedProvider(p.provider);
                        setSelectedModel(m.id);
                        setShowModelPicker(false);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-mono flex items-center justify-between transition cursor-pointer ${
                        selectedModel === m.id
                          ? "bg-accent/10 border border-accent/20 text-accent"
                          : "text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent"
                      }`}
                    >
                      <span className={m.free ? "" : "opacity-70"}>{m.name}</span>
                      {m.free && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                          FREE
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ))}
              {aiProviders.length === 0 && (
                <div className="text-xs text-slate-500 px-2 py-3 text-center">
                  No AI providers configured. Set GEMINI_API_KEY or OPENROUTER_API_KEY.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Premade Preset Selectors */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono text-slate-500 hidden lg:inline">Quick Presets:</span>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => loadPreset("closure")}
              className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition ${
                config.title === PRESETS.closure.title
                  ? "bg-accent/10 border-accent text-accent"
                  : "bg-surface border-border-subtle text-slate-400 hover:text-slate-200"
              }`}
            >
              JS Closures
            </button>
            <button
              onClick={() => loadPreset("event_loop")}
              className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition ${
                config.title === PRESETS.event_loop.title
                  ? "bg-accent/10 border-accent text-accent"
                  : "bg-surface border-border-subtle text-slate-400 hover:text-slate-200"
              }`}
            >
              Event Loop
            </button>
            <button
              onClick={() => loadPreset("quicksort")}
              className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition ${
                config.title === PRESETS.quicksort.title
                  ? "bg-accent/10 border-accent text-accent"
                  : "bg-surface border-border-subtle text-slate-400 hover:text-slate-200"
              }`}
            >
              QuickSort
            </button>
            <button
              onClick={() => loadPreset("banks")}
              className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition ${
                config.title === PRESETS.banks.title
                  ? "bg-accent/10 border-accent text-accent"
                  : "bg-surface border-border-subtle text-slate-400 hover:text-slate-200"
              }`}
            >
              🏦 Banks
            </button>
            <button
              onClick={() => loadPreset("money_transfer")}
              className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition ${
                config.title === PRESETS.money_transfer.title
                  ? "bg-accent/10 border-accent text-accent"
                  : "bg-surface border-border-subtle text-slate-400 hover:text-slate-200"
              }`}
            >
              💸 Transfers
            </button>
          </div>
        </div>
      </header>

      {/* Main split-screen container */}
      <main className="flex-1 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 overflow-hidden">
        
        {/* Left column: Input Methods and controls (5 cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-4 h-full">
          
          {/* Tabs header for inputs */}
          <div className="bg-surface p-1.5 rounded-xl border border-border-subtle flex flex-wrap gap-1">
            <button
              onClick={() => setActiveInputTab("projects")}
              className={`flex-1 flex items-center justify-center space-x-1 py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                activeInputTab === "projects"
                  ? "bg-accent text-black font-semibold shadow-md shadow-accent/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Workspace</span>
            </button>
            <button
              onClick={() => setActiveInputTab("prompt")}
              className={`flex-1 flex items-center justify-center space-x-1 py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                activeInputTab === "prompt"
                  ? "bg-accent text-black font-semibold shadow-md shadow-accent/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>1. Prompt</span>
            </button>
            <button
              onClick={() => setActiveInputTab("script")}
              className={`flex-1 flex items-center justify-center space-x-1 py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                activeInputTab === "script"
                  ? "bg-accent text-black font-semibold shadow-md shadow-accent/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>2. Script</span>
            </button>
            <button
              onClick={() => setActiveInputTab("json")}
              className={`flex-1 flex items-center justify-center space-x-1 py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                activeInputTab === "json"
                  ? "bg-accent text-black font-semibold shadow-md shadow-accent/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <Braces className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
            <button
              onClick={() => setActiveInputTab("docs")}
              className={`flex-1 flex items-center justify-center space-x-1 py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                activeInputTab === "docs"
                  ? "bg-accent text-black font-semibold shadow-md shadow-accent/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Specs</span>
            </button>
          </div>

          {/* Active Input tab panel */}
          <div className="flex-1 min-h-[380px] bg-surface border border-border-subtle rounded-xl p-5 flex flex-col justify-between">
            
            <AnimatePresence mode="wait">
              {activeInputTab === "projects" && (
                <motion.div
                  key="projects"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex-1 flex flex-col justify-between space-y-4"
                >
                  <ProjectManager
                    activeProject={activeProject}
                    onSelectProject={handleSelectProject}
                    onProjectSaved={(p) => setActiveProject(p)}
                    currentScript={scriptInput}
                    currentConfig={config}
                    currentAspectRatio={aspectRatio}
                    onRollbackConfig={(cfg) => {
                      setConfig(cfg);
                      setSuccessMessage("Config rolled back to selected snapshot successfully!");
                      setTimeout(() => setSuccessMessage(null), 3000);
                    }}
                    incrementCost={incrementCost}
                  />
                </motion.div>
              )}

              {activeInputTab === "prompt" && (
                <motion.div
                  key="prompt"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex-1 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-slate-300 font-mono tracking-wider uppercase">
                        Step 1: Draft Narration Script (FR-1.2)
                      </h3>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-accent/10 text-accent border border-accent/20 font-mono">
                        Drafting Pass
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Describe the architectural concept, algorithm, or technical mechanism you want to explain.
                    </p>
                    <textarea
                      value={promptInput}
                      onChange={(e) => setPromptInput(e.target.value)}
                      placeholder="e.g., Explain depth-first search recursive recursion tree vs call stack in JS"
                      className="w-full h-24 bg-dark-bg border border-border-subtle rounded-lg p-3 text-xs font-mono text-slate-300 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent resize-none leading-relaxed"
                    />

                    {/* Pre-made prompts helper */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-500 font-mono">Suggested prompts:</span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          onClick={() => setPromptInput("Explain how Promises resolve microtasks ahead of timers in JavaScript event loops")}
                          className="text-[10px] bg-dark-bg hover:bg-slate-800 border border-border-subtle px-2 py-1 rounded text-slate-400 cursor-pointer"
                        >
                          Promises & Microtasks
                        </button>
                        <button
                          onClick={() => setPromptInput("Demonstrate binary search stack recursion splitting an array in halves")}
                          className="text-[10px] bg-dark-bg hover:bg-slate-800 border border-border-subtle px-2 py-1 rounded text-slate-400 cursor-pointer"
                        >
                          Binary Search Stack
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-border-subtle/50 pt-3">
                    <button
                      onClick={handleDraftScript}
                      disabled={isDraftingScript || !promptInput.trim()}
                      className="w-full bg-accent hover:bg-emerald-400 disabled:bg-slate-800 disabled:cursor-not-allowed text-black font-semibold text-xs py-2.5 rounded-lg flex items-center justify-center space-x-2 shadow-lg transition border-none cursor-pointer"
                    >
                      {isDraftingScript ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-black" />
                          <span>{getProviderDisplay()} Drafting Narratives...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-black" />
                          <span>1. Draft Script with {getProviderDisplay()}</span>
                        </>
                      )}
                    </button>

                    {draftedScript && (
                      <div className="p-2.5 bg-accent/5 border border-accent/15 rounded-lg text-xs leading-relaxed text-slate-300 flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Check className="w-4 h-4 text-accent" />
                          <span>Script draft ready!</span>
                        </div>
                        <button
                          onClick={() => setActiveInputTab("script")}
                          className="text-[10px] font-mono text-accent hover:underline flex items-center space-x-1 cursor-pointer bg-none border-none"
                        >
                          <span>Review / Edit</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeInputTab === "script" && (
                <motion.div
                  key="script"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex-1 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-slate-300 font-mono tracking-wider uppercase">
                        Script to Scene Converter
                      </h3>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-accent/10 text-accent border border-accent/20 font-mono">
                        Structured Output
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Write or paste your custom voiceover script below. The AI will translate your story segments into state configurations matching our visual template parameters.
                    </p>
                    <textarea
                      value={scriptInput}
                      onChange={(e) => setScriptInput(e.target.value)}
                      placeholder="Input technical script narrative..."
                      className="w-full h-36 bg-dark-bg border border-border-subtle rounded-lg p-3 text-xs font-mono text-slate-300 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent resize-none leading-relaxed"
                    />
                  </div>

                  <button
                    onClick={handleGenerateFromScript}
                    disabled={isGenerating || !scriptInput.trim()}
                    className="w-full bg-accent hover:bg-emerald-400 disabled:bg-slate-800 disabled:cursor-not-allowed text-black font-semibold text-xs py-3 rounded-lg flex items-center justify-center space-x-2 transition border-none cursor-pointer"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-black" />
                        <span>AI Translating Script with Schema Validation...</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 text-black" />
                        <span>Translate Script to Animation Layouts</span>
                      </>
                    )}
                  </button>
                </motion.div>
              )}

              {activeInputTab === "json" && (
                <motion.div
                  key="json"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex-1 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3 flex-1 flex flex-col">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-slate-300 font-mono tracking-wider uppercase">
                        Raw Schema Configuration
                      </h3>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-accent/10 text-accent border border-accent/20 font-mono">
                        Bypasses AI
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Upload an existing JSON configuration file (FR-1.4), or paste / edit the active configuration directly. Click "Validate & Apply" to apply.
                    </p>
                    
                    {/* File Uploader button */}
                    <div className="flex items-center space-x-2">
                      <label className="flex-1 flex items-center justify-center space-x-2 border border-dashed border-border-subtle hover:border-slate-700 bg-dark-bg p-2.5 rounded-lg cursor-pointer text-xs text-slate-400 hover:text-slate-200 transition">
                        <Upload className="w-4 h-4 text-accent animate-bounce" />
                        <span>Upload .json file</span>
                        <input
                          type="file"
                          accept=".json"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                if (event.target?.result) {
                                  setJsonText(event.target.result as string);
                                }
                              };
                              reader.readAsText(file);
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <textarea
                      value={jsonText}
                      onChange={(e) => setJsonText(e.target.value)}
                      placeholder="Paste schema JSON here..."
                      className="w-full min-h-[200px] flex-1 bg-dark-bg border border-border-subtle rounded-lg p-2 text-[10px] font-mono text-accent focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent leading-relaxed resize-y"
                    />

                    {/* Interactive Form Editor for Active Scene (FR-1.3, FR-1.4) */}
                    <div className="border-t border-border-subtle/40 pt-3 mt-1.5 flex-1 overflow-y-auto min-h-0">
                      <SceneFormEditor
                        scene={activeScene}
                        onChange={(updatedScene) => {
                          const updatedScenes = [...config.scenes];
                          updatedScenes[currentSceneIdx] = updatedScene;
                          const newConfig = { ...config, scenes: updatedScenes };
                          setConfig(newConfig);
                          setJsonText(JSON.stringify(newConfig, null, 2));
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-border-subtle/40">
                    <button
                      onClick={() => handleCopy(jsonText, "activeConfig")}
                      className="px-4 bg-dark-bg hover:bg-slate-800 border border-border-subtle rounded-lg text-slate-400 text-xs flex items-center justify-center transition cursor-pointer"
                    >
                      <Braces className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleApplyJsonConfig}
                      className="flex-1 bg-accent hover:bg-emerald-400 text-black font-semibold text-xs py-2.5 rounded-lg flex items-center justify-center space-x-2 transition border-none cursor-pointer"
                    >
                      <span>Validate & Apply Config</span>
                    </button>
                  </div>
                </motion.div>
              )}

              {activeInputTab === "docs" && (
                <motion.div
                  key="docs"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex-1 flex flex-col"
                >
                  <TemplateSchemaSpec />
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Feedback states (Success / Errors) */}
          {errorMessage && (
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-start space-x-3 text-rose-400 text-xs leading-relaxed">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 flex items-start space-x-3 text-accent text-xs leading-relaxed">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Global Metadata diagnostics */}
          <div className="bg-surface border border-border-subtle rounded-xl p-4 space-y-3">
            <h4 className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
              Global Video Diagnostics
            </h4>
            <div className="grid grid-cols-2 gap-4 text-xs font-mono">
              <div>
                <span className="text-slate-500 block">Active Timeline:</span>
                <span className="text-slate-300 font-medium">{config.title}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Resolution & FPS:</span>
                <span className="text-slate-300 font-medium">{config.resolution} @ {config.fps}fps</span>
              </div>
              <div>
                <span className="text-slate-500 block">Rendering Theme:</span>
                <span className="text-slate-300 font-medium capitalize">{config.theme.replace("_", " ")}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Total Runtime:</span>
                <span className="text-slate-300 font-medium text-accent">{totalDuration} seconds</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right column: Animation Preview player & timeline (7 cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-4 h-full">
          
          {/* Real-time Preview Area (Title + Player Container) */}
          <div className="flex flex-col space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 bg-surface border border-border-subtle p-3 rounded-xl">
              <div className="flex items-center space-x-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                </span>
                <h3 className="text-xs font-bold text-slate-300 font-mono tracking-wider uppercase">
                  Real-Time Video Preview
                </h3>
              </div>
              
              <div className="flex flex-wrap items-center gap-2">
                {/* Aspect Ratio Selector (FR-1.10) */}
                <div className="flex items-center bg-dark-bg p-1 rounded-lg border border-border-subtle">
                  <button
                    onClick={() => setAspectRatio("16:9")}
                    className={`px-2 py-1 text-[10px] font-mono rounded flex items-center space-x-1 transition cursor-pointer ${
                      aspectRatio === "16:9" ? "bg-accent text-black font-semibold" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Tv className="w-3 h-3" />
                    <span>Landscape (16:9)</span>
                  </button>
                  <button
                    onClick={() => setAspectRatio("9:16")}
                    className={`px-2 py-1 text-[10px] font-mono rounded flex items-center space-x-1 transition cursor-pointer ${
                      aspectRatio === "9:16" ? "bg-accent text-black font-semibold" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Smartphone className="w-3 h-3" />
                    <span>Vertical (9:16)</span>
                  </button>
                </div>

                {/* Resolution Selector (FR-1.9) */}
                <div className="flex items-center bg-dark-bg p-1 rounded-lg border border-border-subtle">
                  <button
                    onClick={() => setResolution("1080p")}
                    className={`px-2 py-1 text-[10px] font-mono rounded transition cursor-pointer ${
                      resolution === "1080p" ? "bg-accent text-black font-semibold" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    1080p
                  </button>
                  <button
                    onClick={() => setResolution("720p")}
                    className={`px-2 py-1 text-[10px] font-mono rounded transition cursor-pointer ${
                      resolution === "720p" ? "bg-accent text-black font-semibold" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    720p
                  </button>
                </div>

                {/* Subtitle Visibility Toggle */}
                <button
                  onClick={() => setShowSubtitles(!showSubtitles)}
                  className={`px-2.5 py-1 text-[10px] font-mono rounded-lg border flex items-center space-x-1.5 transition cursor-pointer ${
                    showSubtitles 
                      ? "bg-accent/10 border-accent/30 text-accent hover:bg-accent/20" 
                      : "bg-[#0b0b0b] border-border-subtle text-slate-400 hover:text-slate-200"
                  }`}
                  title="Toggle narration script subtitle overlay inside the video player"
                >
                  {showSubtitles ? <Eye className="w-3.5 h-3.5 animate-pulse text-accent" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>Subtitles: {showSubtitles ? "ON" : "OFF"}</span>
                </button>

                <div className="text-[10px] text-slate-500 font-mono hidden xl:block">
                  Scene {currentSceneIdx + 1}/{config.scenes.length}
                </div>
              </div>
            </div>

            {/* Animation Render Stage Container */}
            <div className={`w-full rounded-2xl border border-border-subtle bg-dark-bg relative overflow-hidden group shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col ${
              aspectRatio === "9:16" ? "aspect-[9/16] max-w-[292px] mx-auto" : "aspect-[16/9]"
            }`}>
              <div className="flex-1 p-4 relative flex items-center justify-center">
                
                {/* Active Scene Content Renderer */}
                {activeScene ? (
                  <SceneRenderer scene={activeScene} theme={config.theme} resolvedImages={resolvedImages} />
                ) : (
                  <div className="text-slate-500 text-xs font-mono">No active scenes loaded</div>
                )}

                {/* Narrative / Voiceover subtitle pane overlay bottom */}
                {showSubtitles && activeScene?.description && (
                  <div className="absolute bottom-4 left-4 right-4 bg-[#050505]/95 backdrop-blur border border-border-subtle p-2.5 rounded-xl z-20 shadow-xl max-h-[75px] overflow-y-auto">
                    <p className="text-[10px] text-slate-300 leading-normal font-mono text-center">
                      <span className="text-[8px] uppercase tracking-wider font-semibold text-accent block mb-0.5">Narrative Script / Subtitle</span>
                      "{activeScene.description}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Timeline & Controls HUD Panel */}
          <div className="bg-surface border border-border-subtle rounded-xl p-4 space-y-4 shadow-xl">
            
            {/* Playback Progress Details */}
            <div className="flex items-center justify-between text-xs font-mono">
              <div className="flex items-center space-x-2 bg-dark-bg px-2.5 py-1.5 rounded-lg border border-border-subtle">
                <span className="text-accent font-bold">
                  {Math.floor(getGlobalTime()).toString().padStart(2, "0")}:{Math.round((getGlobalTime() % 1) * 100).toString().padStart(2, "0")}
                </span>
                <span className="text-slate-600">/</span>
                <span className="text-slate-500">{totalDuration.toFixed(2)}s</span>
              </div>

              <div className="text-slate-400 flex items-center space-x-1">
                <span className="text-[10px] text-slate-500">Active Scene Progress:</span>
                <span>{sceneElapsedTime.toFixed(1)}s / {activeScene?.duration || 0}s</span>
              </div>
            </div>

            {/* Timeline Scrubbing Bar */}
            <div className="flex items-center space-x-3">
              <input
                type="range"
                min="0"
                max={totalDuration}
                step="0.1"
                value={getGlobalTime()}
                onChange={handleScrubTimeline}
                className="flex-1 accent-accent h-1.5 bg-dark-bg rounded-lg cursor-pointer"
              />
            </div>

            {/* Layout grid representing scenes split durations */}
            <div className="flex gap-1 h-2 bg-dark-bg rounded-full overflow-hidden">
              {config.scenes.map((scene, idx) => {
                const percentage = (scene.duration / totalDuration) * 100;
                const isActive = idx === currentSceneIdx;
                return (
                  <div
                    key={idx}
                    style={{ width: `${percentage}%` }}
                    onClick={() => handleJumpToScene(idx)}
                    className={`h-full cursor-pointer transition ${
                      isActive 
                        ? "bg-accent shadow-[0_0_12px_#10B981]" 
                        : "bg-white/10 hover:bg-white/20"
                    }`}
                    title={`${scene.title} (${scene.duration}s)`}
                  />
                );
              })}
            </div>

            {/* Timeline Control Row */}
            <div className="flex items-center justify-between">
              
              {/* Left play actions */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleJumpToScene(Math.max(0, currentSceneIdx - 1))}
                  className="p-2 bg-dark-bg hover:bg-white/5 border border-border-subtle rounded-lg text-slate-400 hover:text-slate-200 transition"
                  title="Previous scene"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-3 bg-accent hover:bg-emerald-400 text-black rounded-xl shadow-lg shadow-accent/20 transition flex items-center justify-center"
                >
                  {isPlaying ? <Pause className="w-5 h-5 text-black" /> : <Play className="w-5 h-5 ml-0.5 text-black" />}
                </button>

                <button
                  onClick={() => handleJumpToScene(Math.min(config.scenes.length - 1, currentSceneIdx + 1))}
                  className="p-2 bg-dark-bg hover:bg-white/5 border border-border-subtle rounded-lg text-slate-400 hover:text-slate-200 transition"
                  title="Next scene"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              {/* Speed dials */}
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mr-1">Speed:</span>
                {[0.5, 1, 1.5, 2].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`text-[10px] font-mono px-2 py-1 rounded transition ${
                      playbackSpeed === spd
                        ? "bg-accent text-black font-semibold"
                        : "bg-dark-bg text-slate-400 hover:text-slate-200 border border-border-subtle"
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              {/* Subtitles / Audio out-of-scope status indicator */}
              <div className="flex items-center space-x-1.5 bg-dark-bg px-2.5 py-1.5 rounded-lg border border-border-subtle text-[10px] text-zinc-500 font-mono">
                <VolumeX className="w-3.5 h-3.5 text-zinc-600 animate-pulse" />
                <span>Audio (V2 Scope)</span>
              </div>

            </div>

            {/* Render & Export Actions Section */}
            <div className="border-t border-border-subtle/50 pt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="text-xs font-mono text-slate-400 flex items-center space-x-1">
                <Video className="w-3.5 h-3.5 text-accent" />
                <span>Production Exporter:</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {/* Download script separate file */}
                <button
                  onClick={handleExportScriptAsTxt}
                  className="px-3 py-1.5 bg-dark-bg hover:bg-slate-800 border border-border-subtle hover:border-slate-700 rounded-lg text-slate-300 hover:text-white text-xs flex items-center space-x-1.5 transition cursor-pointer"
                  title="Export the narration script as a separate plain text file"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>Export Script (TXT)</span>
                </button>

                {/* Render method toggle */}
                <div className="flex items-center space-x-1.5 bg-dark-bg border border-border-subtle rounded-lg px-2 py-1">
                  <span className="text-[10px] text-slate-500 font-mono mr-1">Engine</span>
                  <button
                    onClick={() => setRenderMethod("remotion")}
                    className={`px-2 py-1 text-[10px] rounded font-mono transition cursor-pointer border-none ${
                      renderMethod === "remotion"
                        ? "bg-accent text-black font-semibold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Remotion
                  </button>
                  <button
                    onClick={() => setRenderMethod("puppeteer")}
                    className={`px-2 py-1 text-[10px] rounded font-mono transition cursor-pointer border-none ${
                      renderMethod === "puppeteer"
                        ? "bg-accent text-black font-semibold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Puppeteer
                  </button>
                </div>

                {/* Highly prominent Export Video trigger button */}
                <button
                  onClick={handleTriggerExport}
                  disabled={isExporting}
                  className="px-4 py-1.5 bg-accent hover:bg-emerald-400 disabled:bg-slate-800 disabled:cursor-not-allowed text-black font-semibold text-xs rounded-lg flex items-center space-x-2 shadow-md shadow-accent/10 transition cursor-pointer border-none"
                >
                  <Settings className={`w-3.5 h-3.5 text-black ${isExporting ? "animate-spin" : ""}`} />
                  <span>{isExporting ? `Compiling (${exportProgress}%)` : "Export MP4 Video"}</span>
                </button>

                {/* Direct Download of Compiled Video if finished */}
                {exportedVideoUrl && (
                  <a
                    href={exportedVideoUrl}
                    download={`techanim_${Date.now()}.mp4`}
                    className="px-4 py-1.5 bg-accent hover:bg-emerald-400 text-black font-bold text-xs rounded-lg flex items-center space-x-1.5 shadow-md shadow-accent/20 transition cursor-pointer"
                    title="Retrieve compiled video file"
                  >
                    <Download className="w-3.5 h-3.5 text-black" />
                    <span>Download MP4</span>
                  </a>
                )}
              </div>
            </div>

          </div>

          {/* Vertical Interactive Scenes selector panel */}
          <div className="bg-surface border border-border-subtle rounded-xl p-4 flex flex-col space-y-3">
            <div className="flex items-center justify-between border-b border-border-subtle pb-2">
              <h4 className="text-xs font-bold text-slate-300 font-mono tracking-wider uppercase">
                Animation Timeline Steps
              </h4>
              <span className="text-[10px] font-mono text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                {config.scenes.length} Scenes
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
              {config.scenes.map((scene, idx) => {
                const isActive = idx === currentSceneIdx;
                return (
                  <button
                    key={scene.id}
                    onClick={() => handleJumpToScene(idx)}
                    className={`p-2.5 rounded-lg border text-left flex items-center justify-between transition ${
                      isActive
                        ? "bg-[#101b17] border-accent shadow"
                        : "bg-dark-bg border-border-subtle hover:border-white/5"
                    }`}
                  >
                    <div className="flex items-center space-x-2 overflow-hidden">
                      <span className={`text-[10px] font-mono w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                        isActive ? "bg-accent text-black font-semibold" : "bg-white/5 border border-border-subtle text-slate-500"
                      }`}>
                        {idx + 1}
                      </span>
                      <div className="overflow-hidden">
                        <span className="text-xs font-semibold text-slate-300 block truncate">{scene.title}</span>
                        <span className="text-[9px] font-mono text-zinc-500 uppercase">{scene.template}</span>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 transition ${isActive ? "text-accent" : "text-slate-700"}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Server-Side Headless Compiler & Exporter Panel (FR-1.6) */}
          <div id="compilation-engine-panel" className="bg-surface border border-border-subtle rounded-xl p-5 space-y-4 shadow-xl">
            
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center space-x-2">
                <Video className="w-4 h-4 text-accent" />
                <h4 className="text-xs font-bold text-slate-300 font-mono tracking-wider uppercase">
                  Serverless Compilation Engine (MP4 Exporter)
                </h4>
              </div>
              <span className="text-[10px] font-mono text-slate-500">60FPS 1080p rendering</span>
            </div>

            {!isExporting ? (
              <div className="flex flex-col space-y-3">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Trigger a headless rendering queue on the server to compile the state-JSON configuration frame-by-frame with Puppeteer and FFmpeg. This bundles the exact visual styles, easing curves, and text overlays.
                </p>
                <button
                  onClick={handleTriggerExport}
                  className="w-full bg-accent hover:bg-emerald-400 text-black font-semibold text-xs py-3 rounded-lg flex items-center justify-center space-x-2 transition border-none cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-black animate-spin" />
                  <span>Start Server-Side Compiling</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Export Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Compilation Buffer Status:</span>
                    <span className="text-accent font-semibold">{exportProgress}%</span>
                  </div>
                  <div className="w-full bg-dark-bg h-2 rounded-full overflow-hidden border border-border-subtle">
                    <motion.div
                      className="bg-accent h-full shadow-[0_0_12px_#10B981]"
                      initial={{ width: 0 }}
                      animate={{ width: `${exportProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>

                {/* Stream logs display box */}
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Render Logs Queue:</span>
                  <div 
                    ref={logsContainerRef}
                    className="bg-[#050505] border border-border-subtle rounded-lg p-3 h-28 overflow-y-auto font-mono text-[10px] text-zinc-400 space-y-1 scroll-smooth"
                  >
                    {exportLogs.map((log, index) => (
                      <div key={index} className="leading-relaxed whitespace-pre-wrap">
                        {log.startsWith("❌") ? (
                          <span className="text-rose-400">{log}</span>
                        ) : log.startsWith("✔") ? (
                          <span className="text-accent">{log}</span>
                        ) : (
                          log
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Exporter End Action buttons */}
                {exportedVideoUrl && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col space-y-2 border-t border-border-subtle pt-3"
                  >
                    <div className="bg-accent/10 border border-accent/20 text-accent rounded-lg p-3 text-xs leading-relaxed flex items-start space-x-2">
                      <CheckCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                      <span>Headless MP4 generation completed successfully! Click Download to retrieve your educational clip.</span>
                    </div>

                    <div className="flex gap-2">
                      <a
                        href={exportedVideoUrl}
                    download={`techanim_${Date.now()}.mp4`}
                        className="flex-1 bg-accent hover:bg-emerald-400 text-black font-bold text-xs py-3 rounded-lg flex items-center justify-center space-x-2 transition"
                      >
                        <Download className="w-4 h-4 text-black" />
                        <span>Download 1080p MP4</span>
                      </a>
                      <button
                        onClick={() => setIsExporting(false)}
                        className="px-4 bg-dark-bg hover:bg-white/5 border border-border-subtle rounded-lg text-slate-400 text-xs flex items-center justify-center transition"
                      >
                        <span>Close</span>
                      </button>
                    </div>
                  </motion.div>
                )}

              </div>
            )}

          </div>

        </div>

      </main>

      {/* Image upload prompt modal */}
      {pendingImagePrompts.length > 0 && (
        <ImageUploadPrompt
          prompts={pendingImagePrompts}
          onComplete={(imgs) => {
            setResolvedImages(prev => ({ ...prev, ...imgs }));
            setPendingImagePrompts([]);
          }}
          onCancel={() => setPendingImagePrompts([])}
        />
      )}

      {/* Workspace integration / frame permissions diagnostic footer */}
      <footer className="border-t border-border-subtle bg-dark-bg px-6 py-4 relative z-10 flex flex-col md:flex-row items-center justify-between text-xs text-zinc-500 space-y-2 md:space-y-0">
        <div className="flex items-center space-x-2 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          <span>Rendering Engine Sandbox: Standalone Node.js Frame compiler</span>
        </div>
        <div className="flex items-center space-x-4">
          <a 
            href="https://ai.studio/build" 
            target="_blank" 
            rel="noreferrer" 
            className="hover:text-slate-300 flex items-center space-x-1 transition"
          >
            <span>Google AI Studio Build</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </footer>
    </div>
  );
}
