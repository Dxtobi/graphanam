import React, { useEffect, useState } from "react";
import { 
  FolderOpen, 
  Plus, 
  Save, 
  Trash2, 
  History, 
  Film, 
  Download, 
  RefreshCw, 
  Check, 
  ArrowLeftRight 
} from "lucide-react";
import { VideoConfig } from "../types.ts";

export interface ProjectRender {
  id: string;
  timestamp: string;
  title: string;
  resolution: string;
  aspectRatio: "16:9" | "9:16";
  duration: number;
  url: string;
}

export interface ProjectVersion {
  timestamp: string;
  config: any;
}

export interface Project {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  script: string;
  config: any;
  aspectRatio: "16:9" | "9:16";
  versions: ProjectVersion[];
  renders: ProjectRender[];
}

interface ProjectManagerProps {
  activeProject: Project | null;
  onSelectProject: (project: Project) => void;
  onProjectSaved: (project: Project) => void;
  currentScript: string;
  currentConfig: VideoConfig;
  currentAspectRatio: "16:9" | "9:16";
  onRollbackConfig: (config: VideoConfig) => void;
  incrementCost: () => void;
}

export default function ProjectManager({
  activeProject,
  onSelectProject,
  onProjectSaved,
  currentScript,
  currentConfig,
  currentAspectRatio,
  onRollbackConfig,
  incrementCost
}: ProjectManagerProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [newProjectTitle, setNewProjectTitle] = useState<string>("");
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Load projects on load
  const loadAllProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (res.ok && data.success) {
        setProjects(data.projects);
        // If there's an active project, sync its latest state from DB
        if (activeProject) {
          const latest = data.projects.find((p: Project) => p.id === activeProject.id);
          if (latest) {
            onSelectProject(latest);
          }
        }
      }
    } catch (err) {
      console.error("Failed to load projects:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllProjects();
  }, []);

  // Sync projects periodically or when activeProject changes
  useEffect(() => {
    if (activeProject) {
      // Find active project in current local list and sync
      const updatedList = projects.map(p => p.id === activeProject.id ? activeProject : p);
      setProjects(updatedList);
    }
  }, [activeProject]);

  // Create a new empty project
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim()) return;

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newProjectTitle,
          script: "",
          config: currentConfig,
          aspectRatio: currentAspectRatio
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setProjects([data.project, ...projects]);
        onSelectProject(data.project);
        setNewProjectTitle("");
      }
    } catch (err) {
      console.error("Failed to create project:", err);
    }
  };

  // Save active project to DB (FR-1.10)
  const handleSaveActiveProject = async () => {
    if (!activeProject) return;
    setSaveStatus("Saving...");

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeProject.id,
          title: activeProject.title,
          script: currentScript,
          config: currentConfig,
          aspectRatio: currentAspectRatio
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onProjectSaved(data.project);
        setSaveStatus("Saved perfectly!");
        setTimeout(() => setSaveStatus(null), 2500);
      } else {
        setSaveStatus("Failed to save");
      }
    } catch (err) {
      console.error("Failed to save project:", err);
      setSaveStatus("Error saving");
    }
  };

  // Delete a project
  const handleDeleteProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this project? This will permanently remove its script and render history.")) {
      return;
    }

    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        const filtered = projects.filter(p => p.id !== id);
        setProjects(filtered);
        if (activeProject?.id === id) {
          // Unselect or select another
          if (filtered.length > 0) {
            onSelectProject(filtered[0]);
          } else {
            // Re-fetch default projects or reset state
            window.location.reload();
          }
        }
      }
    } catch (err) {
      console.error("Failed to delete project:", err);
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Create New Project form */}
      <form onSubmit={handleCreateProject} className="flex gap-2">
        <input
          type="text"
          value={newProjectTitle}
          onChange={(e) => setNewProjectTitle(e.target.value)}
          placeholder="New project title..."
          className="flex-1 bg-dark-bg border border-border-subtle rounded-lg px-3 py-2 text-xs font-sans text-slate-200 focus:outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={!newProjectTitle.trim()}
          className="bg-accent hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-black px-3 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-1 border-none cursor-pointer"
        >
          <Plus className="w-4 h-4 text-black" />
          <span className="hidden sm:inline">New</span>
        </button>
      </form>

      {/* Project Selector List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
            <FolderOpen className="w-3.5 h-3.5 text-accent" />
            <span>Saved Projects Desk</span>
          </span>
          <button 
            type="button"
            onClick={loadAllProjects} 
            className="text-[10px] text-slate-500 hover:text-accent font-mono flex items-center space-x-1 bg-none border-none cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin text-accent" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
          {projects.length === 0 ? (
            <div className="text-[10px] text-zinc-600 font-mono text-center py-4 border border-dashed border-border-subtle rounded-lg">
              No saved projects yet. Create one above!
            </div>
          ) : (
            projects.map((proj) => {
              const isActive = activeProject?.id === proj.id;
              return (
                <div
                  key={proj.id}
                  onClick={() => onSelectProject(proj)}
                  className={`group p-2.5 rounded-lg border flex items-center justify-between transition cursor-pointer ${
                    isActive
                      ? "bg-accent/10 border-accent text-accent"
                      : "bg-dark-bg border-border-subtle hover:border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="overflow-hidden pr-2 flex-1">
                    <span className="text-xs font-semibold block truncate">{proj.title}</span>
                    <span className="text-[9px] font-mono text-zinc-500 block">
                      Saved: {new Date(proj.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteProject(proj.id, e)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 rounded hover:bg-white/5 opacity-0 group-hover:opacity-100 transition bg-none border-none cursor-pointer"
                    title="Delete project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Active Project Actions */}
      {activeProject && (
        <div className="border-t border-border-subtle/50 pt-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-300 font-bold">
              Active: <span className="text-accent underline font-sans text-xs">{activeProject.title}</span>
            </span>
            <button
              onClick={handleSaveActiveProject}
              className="bg-accent/10 hover:bg-accent/25 text-accent border border-accent/20 px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer"
            >
              {saveStatus === "Saved perfectly!" ? (
                <Check className="w-3.5 h-3.5 text-accent" />
              ) : (
                <Save className="w-3.5 h-3.5 text-accent animate-pulse" />
              )}
              <span>{saveStatus || "Save Workspace"}</span>
            </button>
          </div>

          {/* Render History Segment */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
              <Film className="w-3.5 h-3.5 text-accent" />
              <span>Completed Renders history ({activeProject.renders?.length || 0})</span>
            </span>

            <div className="space-y-1.5 max-h-[140px] overflow-y-auto bg-dark-bg p-2 rounded-lg border border-border-subtle/40 pr-1">
              {!activeProject.renders || activeProject.renders.length === 0 ? (
                <div className="text-[9px] text-zinc-600 font-mono text-center py-4">
                  No renders on file. Click "Start Server-Side Compiling" below!
                </div>
              ) : (
                activeProject.renders.map((render) => (
                  <div 
                    key={render.id} 
                    className="bg-surface border border-border-subtle rounded p-2 flex items-center justify-between text-[11px]"
                  >
                    <div className="overflow-hidden flex-1 pr-2">
                      <span className="font-semibold text-slate-300 block truncate">{render.title}</span>
                      <span className="text-[9px] text-zinc-500 font-mono block">
                        {render.resolution} ({render.aspectRatio === "9:16" ? "9:16 Shorts" : "16:9 Landscape"}) • {render.duration}s
                      </span>
                    </div>
                    <a
                      href={render.url}
                      download={`techanim_${render.id}.mp4`}
                      className="p-1.5 bg-accent/10 border border-accent/20 rounded text-accent hover:bg-accent hover:text-black transition"
                      title="Download MP4"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Configuration Version Rollbacks */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
              <History className="w-3.5 h-3.5 text-accent" />
              <span>JSON Config Backups / Rollbacks ({activeProject.versions?.length || 0})</span>
            </span>

            <div className="space-y-1.5 max-h-[120px] overflow-y-auto bg-dark-bg p-2 rounded-lg border border-border-subtle/40 pr-1">
              {!activeProject.versions || activeProject.versions.length === 0 ? (
                <div className="text-[9px] text-zinc-600 font-mono text-center py-4">
                  No previous snapshots on file. Make edits and save to backup snapshots.
                </div>
              ) : (
                activeProject.versions.map((ver, idx) => (
                  <div 
                    key={idx} 
                    className="bg-surface border border-border-subtle rounded p-2 flex items-center justify-between text-[11px]"
                  >
                    <div className="flex-1">
                      <span className="font-semibold text-slate-400 block font-mono text-[9px]">
                        Backup {activeProject.versions.length - idx}
                      </span>
                      <span className="text-[9px] text-zinc-500 font-mono">
                        {new Date(ver.timestamp).toLocaleTimeString()} ({ver.config?.scenes?.length || 0} scenes)
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        onRollbackConfig(ver.config);
                        incrementCost();
                      }}
                      className="text-[10px] font-mono px-2 py-1 border border-accent/20 hover:border-accent bg-accent/5 hover:bg-accent hover:text-black text-accent rounded transition cursor-pointer"
                    >
                      Rollback
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
