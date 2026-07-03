import { useState } from "react";
import { BookOpen, Copy, Check, Terminal, Code, HelpCircle } from "lucide-react";

export default function TemplateSchemaSpec() {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const schemaSpec = `{
  "title": "Topic Name",
  "fps": 30,
  "resolution": "1080p" | "720p",
  "theme": "dark_minimal" | "cyberpunk" | "gruvbox",
  "scenes": [ ... ]
}`;

  const titleCardSample = `{
  "id": "scene_1",
  "template": "title_card",
  "duration": 5,
  "title": "Introduction Card",
  "description": "Voiceover narrative for this screen goes here.",
  "params": {
    "heading": "Lexical Scope",
    "subheading": "Demystifying Scope Chains",
    "alignment": "center",
    "bgGradient": "from-slate-900 via-indigo-950 to-black"
  }
}`;

  const codeEditorSample = `{
  "id": "scene_2",
  "template": "code_editor",
  "duration": 8,
  "title": "Define variable count",
  "description": "Inside our parent function we initialize a state counter.",
  "params": {
    "code": "function parent() {\\n  let count = 0;\\n  return () => count++;\\n}",
    "language": "javascript",
    "highlightedLines": [2],
    "fileName": "counter.js"
  }
}`;

  const callStackSample = `{
  "id": "scene_3",
  "template": "call_stack",
  "duration": 6,
  "title": "Execute parents context",
  "description": "Now when parent executes, we push its scope onto the call stack.",
  "params": {
    "items": ["global", "parent"],
    "activeItem": "parent",
    "action": "push"
  }
}`;

  const eventLoopSample = `{
  "id": "scene_4",
  "template": "event_loop",
  "duration": 7,
  "title": "Trigger setTimeout Timer",
  "description": "We trigger our setTimeout Web API, starting a 100ms background thread.",
  "params": {
    "callStack": ["main", "setTimeout"],
    "webApis": ["Timer (100ms)"],
    "callbackQueue": [],
    "activeComponent": "webApis",
    "phaseDescription": "Background browser timer starts"
  }
}`;

  return (
    <div className="bg-surface border border-border-subtle rounded-xl p-6 shadow-xl space-y-6">
      <div className="flex items-center space-x-2 border-b border-border-subtle pb-3">
        <BookOpen className="w-5 h-5 text-accent" />
        <h3 className="text-base font-semibold text-slate-200 font-display">
          TechAnim JSON Schema Specs
        </h3>
      </div>
 
      <p className="text-xs text-slate-400 leading-relaxed">
        Bypass AI entirely by writing or uploading a raw JSON animation configuration. Let's explore the available visual templates and parameters required by our render pipelines.
      </p>
 
      {/* Global Metadata Spec */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs font-mono font-semibold text-slate-300 flex items-center space-x-1">
            <Terminal className="w-3.5 h-3.5 text-accent" />
            <span>1. Global Video Object Schema</span>
          </span>
          <button
            onClick={() => handleCopy(schemaSpec, "global")}
            className="text-slate-500 hover:text-slate-300 text-xs flex items-center space-x-1"
          >
            {copied === "global" ? (
              <Check className="w-3.5 h-3.5 text-accent" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied === "global" ? "Copied" : "Copy"}</span>
          </button>
        </div>
        <pre className="text-[11px] font-mono bg-dark-bg border border-border-subtle p-3.5 rounded-lg text-accent overflow-x-auto leading-relaxed">
          {schemaSpec}
        </pre>
      </div>
 
      {/* Grid of templates */}
      <div className="space-y-4 pt-2">
        <span className="text-xs font-mono font-semibold text-slate-300 flex items-center space-x-1">
          <Code className="w-3.5 h-3.5 text-accent" />
          <span>2. Visual Template Scenes (Lego Bricks)</span>
        </span>
 
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Template: Title Card */}
          <div className="bg-dark-bg border border-border-subtle rounded-lg p-4 space-y-2">
            <div className="flex justify-between items-center border-b border-border-subtle pb-1.5">
              <span className="text-xs font-mono font-semibold text-slate-300">
                template: "title_card"
              </span>
              <button
                onClick={() => handleCopy(titleCardSample, "tcard")}
                className="text-slate-500 hover:text-zinc-400 text-[10px] flex items-center space-x-1"
              >
                {copied === "tcard" ? (
                  <Check className="w-3 h-3 text-accent" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>Copy</span>
              </button>
            </div>
            <pre className="text-[10px] font-mono text-accent overflow-x-auto max-h-[140px]">
              {titleCardSample}
            </pre>
          </div>
 
          {/* Template: Code Editor */}
          <div className="bg-dark-bg border border-border-subtle rounded-lg p-4 space-y-2">
            <div className="flex justify-between items-center border-b border-border-subtle pb-1.5">
              <span className="text-xs font-mono font-semibold text-slate-300">
                template: "code_editor"
              </span>
              <button
                onClick={() => handleCopy(codeEditorSample, "ceditor")}
                className="text-slate-500 hover:text-zinc-400 text-[10px] flex items-center space-x-1"
              >
                {copied === "ceditor" ? (
                  <Check className="w-3 h-3 text-accent" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>Copy</span>
              </button>
            </div>
            <pre className="text-[10px] font-mono text-accent overflow-x-auto max-h-[140px]">
              {codeEditorSample}
            </pre>
          </div>
 
          {/* Template: Call Stack */}
          <div className="bg-dark-bg border border-border-subtle rounded-lg p-4 space-y-2">
            <div className="flex justify-between items-center border-b border-border-subtle pb-1.5">
              <span className="text-xs font-mono font-semibold text-slate-300">
                template: "call_stack"
              </span>
              <button
                onClick={() => handleCopy(callStackSample, "cstack")}
                className="text-slate-500 hover:text-zinc-400 text-[10px] flex items-center space-x-1"
              >
                {copied === "cstack" ? (
                  <Check className="w-3 h-3 text-accent" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>Copy</span>
              </button>
            </div>
            <pre className="text-[10px] font-mono text-accent overflow-x-auto max-h-[140px]">
              {callStackSample}
            </pre>
          </div>
 
          {/* Template: Event Loop */}
          <div className="bg-dark-bg border border-border-subtle rounded-lg p-4 space-y-2">
            <div className="flex justify-between items-center border-b border-border-subtle pb-1.5">
              <span className="text-xs font-mono font-semibold text-slate-300">
                template: "event_loop"
              </span>
              <button
                onClick={() => handleCopy(eventLoopSample, "eloop")}
                className="text-slate-500 hover:text-zinc-400 text-[10px] flex items-center space-x-1"
              >
                {copied === "eloop" ? (
                  <Check className="w-3 h-3 text-accent" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>Copy</span>
              </button>
            </div>
            <pre className="text-[10px] font-mono text-accent overflow-x-auto max-h-[140px]">
              {eventLoopSample}
            </pre>
          </div>
 
        </div>
      </div>
    </div>
  );
}
