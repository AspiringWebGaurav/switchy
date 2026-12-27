"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  Plus,
  Eye,
  Edit3,
  Trash2,
  X,
  Check,
  Maximize2,
  Save,
  RotateCcw,
  Zap,
  Search,
} from "lucide-react";
import { BUILTIN_TEMPLATES, type LayoutTemplate } from "@/types/template";
import { TEMPLATE_CATEGORIES } from "@/config/template-library";
import { modes } from "@/components/modes/mode-selector";
import { useToast } from "@/components/shared/toast-provider";

interface Project {
  id: string;
  name: string;
  publicKey: string;
  mode: string;
  enabled?: boolean;
  detected?: boolean;
  activeTemplateId?: string;
}

interface ProjectTemplatesProps {
  project: Project;
  onRefresh: () => void;
}

const modeIcons: Record<string, string> = {
  maintenance: '<svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.048.58.024 1.194-.14 1.743"></path></svg>',
  offline: '<svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18M8.111 8.111A5.97 5.97 0 006 12c0 .337.028.666.081.988M12.5 6.029A6 6 0 0118 12c0 .337-.028.666-.081.988M9 9a3 3 0 013-3 3 3 0 013 3M9 9l6 6M12 12v.01"></path></svg>',
  preview: '<svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>',
  medical: '<svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"></path></svg>',
  migrating: '<svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3m3 3a3 3 0 100 6h13.5a3 3 0 100-6m-16.5-3a3 3 0 013-3h13.5a3 3 0 013 3m-19.5 0a4.5 4.5 0 01.9-2.7L5.737 5.1a3.375 3.375 0 012.7-1.35h7.126c1.062 0 2.062.5 2.7 1.35l2.587 3.45a4.5 4.5 0 01.9 2.7m0 0a3 3 0 01-3 3m0 3h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008zm-3 6h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008z"></path></svg>',
  "coming-soon": '<svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
  incident: '<svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"></path></svg>',
  launching: '<svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"></path></svg>',
};

const defaultMessages: Record<string, string> = {
  maintenance: "We're currently performing maintenance.",
  offline: "This service is currently offline.",
  preview: "You're viewing a preview environment.",
  medical: "Our team is currently on leave.",
  migrating: "We're migrating to a new platform.",
  "coming-soon": "Coming soon!",
  incident: "We're experiencing an incident.",
  launching: "Launching soon — stay tuned!",
};

export function ProjectTemplates({ project, onRefresh }: ProjectTemplatesProps) {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<LayoutTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<LayoutTemplate | null>(null);
  const [previewMode, setPreviewMode] = useState("maintenance");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<LayoutTemplate | null>(null);
  const [customTemplates, setCustomTemplates] = useState<LayoutTemplate[]>([]);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(project.activeTemplateId || null);
  const [activating, setActivating] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [visibleCount, setVisibleCount] = useState(19);

  // Sync activeTemplateId with project prop
  useEffect(() => {
    const t = setTimeout(() => setActiveTemplateId(project.activeTemplateId || null), 0);
    return () => clearTimeout(t);
  }, [project.activeTemplateId]);

  // Load custom templates
  useEffect(() => {
    async function loadTemplates() {
      try {
        const res = await fetch(`/api/v1/projects/${project.id}/templates`);
        if (res.ok) {
          const { data } = await res.json();
          setCustomTemplates(data.templates || []);
        }
      } catch {
        // Silent fail
      }
    }
    loadTemplates();
  }, [project.id]);

  // Combine builtin and custom templates
  useEffect(() => {
    const t = setTimeout(() => setTemplates([...BUILTIN_TEMPLATES, ...customTemplates]), 0);
    return () => clearTimeout(t);
  }, [customTemplates]);

  const previewModes = modes.filter(m => !['live', 'custom'].includes(m.value)).slice(0, 4);

  const modeTitles: Record<string, string> = {
    maintenance: "Scheduled Maintenance",
    offline: "Service Offline",
    preview: "Preview Environment",
    medical: "Team On Leave",
    incident: "Service Incident",
    migrating: "Migration In Progress",
    "coming-soon": "Coming Soon",
    launching: "Launching Soon",
  };

  function generatePreviewHTML(template: LayoutTemplate, mode: string): string {
    const message = defaultMessages[mode] || "This site is currently unavailable.";
    const icon = modeIcons[mode] || modeIcons.maintenance;
    const title = modeTitles[mode] || mode.charAt(0).toUpperCase() + mode.slice(1);
    const modeLabel = mode.replace(/-/g, " ");
    
    const html = template.html
      .replace(/\{\{ICON\}\}/g, icon)
      .replace(/\{\{MESSAGE\}\}/g, message)
      .replace(/\{\{TITLE\}\}/g, title)
      .replace(/\{\{MODE_LABEL\}\}/g, modeLabel)
      .replace(/\{\{#BUTTON\}\}[\s\S]*?\{\{\/BUTTON\}\}/g, "");

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; overflow: hidden; }
    ${template.css}
  </style>
</head>
<body>${html}</body>
</html>`;
  }

  async function handleSaveTemplate(template: LayoutTemplate) {
    try {
      const method = template.id && customTemplates.find(t => t.id === template.id) ? "PUT" : "POST";
      const res = await fetch(`/api/v1/projects/${project.id}/templates`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(template),
      });
      if (res.ok) {
        const { data } = await res.json();
        if (method === "POST") {
          setCustomTemplates([...customTemplates, data.template]);
        } else {
          setCustomTemplates(customTemplates.map(t => t.id === template.id ? data.template : t));
        }
        setShowEditor(false);
        setEditingTemplate(null);
      }
    } catch {
      // Handle error
    }
  }

  async function handleDeleteTemplate(templateId: string) {
    if (!confirm("Delete this template?")) return;
    try {
      const res = await fetch(`/api/v1/projects/${project.id}/templates/${templateId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCustomTemplates(customTemplates.filter(t => t.id !== templateId));
        if (selectedTemplate?.id === templateId) setSelectedTemplate(null);
        // If deleted template was active, refresh project data
        if (project.activeTemplateId === templateId) {
          onRefresh();
        }
      }
    } catch {
      // Handle error
    }
  }

  async function handleActivateTemplate(templateId: string) {
    setActivating(templateId);
    // Optimistic update
    setActiveTemplateId(templateId);
    try {
      const res = await fetch(`/api/v1/projects/${project.id}/templates/activate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId }),
      });
      if (res.ok) {
        // Refresh project data to sync activeTemplateId
        onRefresh();
      } else {
        // Revert on error
        setActiveTemplateId(project.activeTemplateId || null);
      }
    } catch {
      // Revert on error
      setActiveTemplateId(project.activeTemplateId || null);
    } finally {
      setActivating(null);
    }
  }

  async function handleDeactivateTemplate() {
    const previousId = activeTemplateId;
    // Optimistic update
    setActiveTemplateId(null);
    try {
      const res = await fetch(`/api/v1/projects/${project.id}/templates/activate`, {
        method: "DELETE",
      });
      if (res.ok) {
        if (previousId) {
          toast({
            title: "Template deactivated",
            description: "Reverted to the default glass layout.",
            variant: "info",
            actionLabel: "Undo",
            onAction: () => {
              void handleActivateTemplate(previousId);
            },
          });
        }
        // Refresh project data to sync activeTemplateId
        onRefresh();
      } else {
        // Revert on error
        setActiveTemplateId(previousId);
      }
    } catch {
      // Revert on error
      setActiveTemplateId(previousId);
    }
  }

  function openEditor(template?: LayoutTemplate) {
    if (template) {
      // Copy the template for editing
      setEditingTemplate({ 
        ...template,
        id: template.type === 'builtin' ? '' : template.id, // Clear ID if copying a built-in
        name: template.type === 'builtin' ? `${template.name} Copy` : template.name,
        type: 'custom',
      });
    } else if (selectedTemplate) {
      // Use selected template as base
      setEditingTemplate({
        ...selectedTemplate,
        id: '',
        name: `${selectedTemplate.name} Copy`,
        type: 'custom',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    } else {
      // Start with minimal empty template
      setEditingTemplate({
        id: "",
        name: "My Template",
        description: "Custom overlay template",
        type: "custom",
        preview: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        html: `<div class="switchy-overlay">
  <div class="switchy-content">
    <div class="switchy-icon">{{ICON}}</div>
    <h1 class="switchy-title">{{MESSAGE}}</h1>
    {{#BUTTON}}<a href="{{REDIRECT}}" class="switchy-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}
    <p class="switchy-footer">We'll be back soon</p>
  </div>
</div>`,
        css: `.switchy-overlay {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  z-index: 999999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0a0a0a;
  font-family: system-ui, -apple-system, sans-serif;
}
.switchy-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 24px;
  max-width: 480px;
}
.switchy-icon {
  width: 64px;
  height: 64px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}
.switchy-title {
  margin: 0 0 16px;
  font-size: 24px;
  font-weight: 600;
  color: #fff;
}
.switchy-btn {
  margin-top: 24px;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #000;
  background: #fff;
  text-decoration: none;
}
.switchy-footer {
  margin-top: 32px;
  font-size: 12px;
  color: #666;
}`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    setShowEditor(true);
  }

  // Allow Escape key to close fullscreen preview
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  // Fullscreen preview modal (portaled to document.body so parent transforms never clip the close button)
  if (isFullscreen && selectedTemplate && typeof document !== "undefined") {
    return createPortal(
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label="Template fullscreen preview"
        className="fixed inset-0 z-[120] bg-black"
      >
        <button
          type="button"
          onClick={() => setIsFullscreen(false)}
          aria-label="Close preview"
          className="fixed right-4 top-4 z-[130] inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-black/65 px-4 text-[13px] font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-black/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <X size={16} aria-hidden="true" />
          <span>Close</span>
        </button>
        <div className="fixed left-1/2 top-4 z-[130] flex max-w-[calc(100vw-132px)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/60 px-2 py-1 backdrop-blur-md">
          {previewModes.map((mode) => (
            <button
              key={mode.value}
              type="button"
              onClick={() => setPreviewMode(mode.value)}
              className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                previewMode === mode.value
                  ? "bg-white text-black"
                  : "text-white/75 hover:text-white"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
        <iframe
          srcDoc={generatePreviewHTML(selectedTemplate, previewMode)}
          className="h-full w-full border-0"
          title="Template Preview"
        />
      </motion.div>,
      document.body
    );
  }

  // Template editor modal
  if (showEditor && editingTemplate) {
    return (
      <TemplateEditor
        template={editingTemplate}
        onSave={handleSaveTemplate}
        onClose={() => {
          setShowEditor(false);
          setEditingTemplate(null);
        }}
        previewMode={previewMode}
        generatePreviewHTML={generatePreviewHTML}
      />
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTemplates = templates.filter((t) => {
    const matchesCategory =
      activeCategory === "All"
        ? true
        : activeCategory === "Custom"
        ? t.type === "custom"
        : (t.category || "Classic") === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      t.name.toLowerCase().includes(normalizedQuery) ||
      t.description.toLowerCase().includes(normalizedQuery) ||
      (t.category || "").toLowerCase().includes(normalizedQuery)
    );
  });
  const visibleTemplates = filteredTemplates.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredTemplates.length - visibleTemplates.length);

  return (
    <div className="space-y-3.5" onClick={() => setSelectedTemplate(null)}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-sm font-semibold text-stone-900">
            Layout Templates{" "}
            <span className="ml-1 rounded-full bg-stone-100 px-2 py-0.5 font-mono text-[10.5px] font-medium text-stone-500">
              {templates.length}
            </span>
          </h2>
          <p className="hidden text-xs text-stone-500 sm:inline">
            Choose how your overlay looks when a mode is active
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); openEditor(); }}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] bg-[var(--blk-accent-fill,#4f46e5)] px-3 text-xs font-medium text-white transition-all hover:brightness-105"
        >
          <Plus size={14} />
          Add Custom
        </button>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center" onClick={(e) => e.stopPropagation()}>
        <div className="relative w-full sm:max-w-[260px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(19);
            }}
            placeholder={`Search ${templates.length} templates...`}
            className="h-9 w-full rounded-xl border border-stone-200 bg-white pl-8 pr-3 text-[13px] text-stone-900 outline-none transition-colors placeholder:text-stone-400 focus:border-[#7aa7d6] focus:ring-2 focus:ring-[#7aa7d6]/20"
          />
        </div>

        <div className="hide-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto pb-0.5">
          {["All", "Custom", "Classic", ...TEMPLATE_CATEGORIES].map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setVisibleCount(19);
                }}
                className={`min-h-[32px] shrink-0 cursor-pointer rounded-full border px-3 text-[12px] font-medium transition-colors ${
                  active
                    ? "border-[#0f172a] bg-[#0f172a] text-white"
                    : "border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Template Gallery — equal-height aligned single row on wide desktop */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 items-stretch">
        {visibleTemplates.map((template) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`group relative flex h-full flex-col overflow-hidden rounded-xl border bg-[var(--bjork-surface,#ffffff)] transition-all cursor-pointer ${
              selectedTemplate?.id === template.id
                ? "border-indigo-500 ring-2 ring-indigo-500/20"
                : "border-stone-200 hover:border-stone-300"
            }`}
            onClick={(e) => { e.stopPropagation(); setSelectedTemplate(t => t?.id === template.id ? null : template); }}
          >
            {/* Fast CSS Mini-Preview Thumbnail (zero iframe lag for 100+ templates; full live iframe opens in Preview/Editor) */}
            <div
              className="aspect-video relative overflow-hidden flex items-center justify-center p-3"
              style={{ background: template.preview }}
            >
              {template.category ? (
                <div className="flex w-[76%] flex-col items-center gap-1.5 rounded-lg border border-white/20 bg-black/25 px-3 py-2.5 text-center backdrop-blur-md">
                  <span className="h-3.5 w-3.5 rounded-full bg-white/85" />
                  <span className="h-1.5 w-14 rounded-full bg-white/85" />
                  <span className="h-1 w-10 rounded-full bg-white/45" />
                  <span className="mt-0.5 h-2.5 w-12 rounded-full bg-white/75" />
                </div>
              ) : (
                <iframe
                  srcDoc={generatePreviewHTML(template, "maintenance")}
                  className="absolute inset-0 w-[400%] h-[400%] origin-top-left scale-[0.25] pointer-events-none"
                  title={template.name}
                  loading="lazy"
                />
              )}
              
              {/* Hover Actions - Center */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedTemplate(template);
                    setIsFullscreen(true);
                  }}
                  className="p-2 rounded-lg bg-white/90 hover:bg-white text-stone-700 transition-colors"
                  title="Preview fullscreen"
                >
                  <Maximize2 size={18} />
                </button>
                {template.type === "custom" && (
                  <>
                    {activeTemplateId === template.id ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeactivateTemplate();
                        }}
                        className="p-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors"
                        title="Deactivate template"
                      >
                        <X size={18} />
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleActivateTemplate(template.id);
                        }}
                        disabled={activating === template.id}
                        className="p-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors disabled:opacity-50"
                        title="Activate template"
                      >
                        <Zap size={18} />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditor(template);
                      }}
                      className="p-2 rounded-lg bg-white/90 hover:bg-white text-stone-700 transition-colors"
                      title="Edit template"
                    >
                      <Edit3 size={18} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTemplate(template.id);
                      }}
                      className="p-2 rounded-lg bg-white/90 hover:bg-white text-red-600 transition-colors"
                      title="Delete template"
                    >
                      <Trash2 size={18} />
                    </button>
                  </>
                )}
              </div>

              {/* Badge - Top Left */}
              {template.type === "builtin" && (
                <div className="absolute top-2 left-2 px-2 py-0.5 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-medium text-stone-600">
                  Built-in
                </div>
              )}
              {template.type === "custom" && (
                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                  <div className="px-2 py-0.5 bg-indigo-500/90 backdrop-blur-sm rounded-full text-[10px] font-medium text-white">
                    Custom
                  </div>
                  {activeTemplateId === template.id && (
                    <div className="px-2 py-0.5 bg-emerald-500/90 backdrop-blur-sm rounded-full text-[10px] font-medium text-white flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      Active
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Right - Activate/Active Button (always visible for custom) */}
              {template.type === "custom" && (
                <div className="absolute bottom-2 right-2">
                  {activeTemplateId === template.id ? (
                    <div className="flex items-center gap-1 px-2 py-1 bg-emerald-500 rounded-lg text-[10px] font-medium text-white">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      Active
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleActivateTemplate(template.id);
                      }}
                      disabled={activating === template.id}
                      className="flex items-center gap-1 px-2 py-1 bg-white/90 hover:bg-emerald-500 hover:text-white rounded-lg text-[10px] font-medium text-emerald-600 transition-colors disabled:opacity-50 shadow-sm"
                    >
                      <Zap size={12} />
                      {activating === template.id ? "Activating..." : "Activate"}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex flex-1 flex-col justify-start bg-white p-3">
              <h3 className="text-sm font-medium leading-snug text-stone-900">{template.name}</h3>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-stone-500">{template.description}</p>
            </div>

            {/* Selected indicator */}
            {selectedTemplate?.id === template.id && (
              <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center">
                <Check size={12} className="text-white" />
              </div>
            )}
          </motion.div>
        ))}

        {/* Add Custom Template Card */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={(e) => { e.stopPropagation(); openEditor(); }}
          className="group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-dashed border-stone-300 bg-white text-left transition-all hover:border-indigo-400"
        >
          {/* Preview area - matches template card aspect-video */}
          <div className="flex aspect-video w-full shrink-0 flex-col items-center justify-center gap-3 bg-stone-50 transition-colors group-hover:bg-indigo-50/50">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 transition-colors group-hover:bg-indigo-100">
              <Plus size={24} className="text-stone-400 group-hover:text-indigo-500" />
            </div>
          </div>
          {/* Footer - matches template card info section */}
          <div className="flex flex-1 w-full flex-col justify-start bg-white p-3">
            <h3 className="text-sm font-medium leading-snug text-stone-900 transition-colors group-hover:text-indigo-600">Add Custom Template</h3>
            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-stone-500">Paste your own HTML &amp; CSS</p>
          </div>
        </motion.button>
      </div>

      {/* Pagination / Load More */}
      {remainingCount > 0 && (
        <div className="flex justify-center pt-2" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 20)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-stone-300 bg-white px-5 text-[13px] font-semibold text-stone-800 shadow-sm transition-colors hover:bg-stone-50"
          >
            Load more ({remainingCount} remaining)
          </button>
        </div>
      )}

      {filteredTemplates.length === 0 && (
        <div className="rounded-2xl border border-dashed border-stone-300 py-10 text-center text-sm text-stone-500">
          No templates match &ldquo;{searchQuery}&rdquo;.
        </div>
      )}

    </div>
  );
}

// Template Editor Component
interface TemplateEditorProps {
  template: LayoutTemplate;
  onSave: (template: LayoutTemplate) => void;
  onClose: () => void;
  previewMode: string;
  generatePreviewHTML: (template: LayoutTemplate, mode: string) => string;
}

function TemplateEditor({ template, onSave, onClose, previewMode, generatePreviewHTML }: TemplateEditorProps) {
  const [editedTemplate, setEditedTemplate] = useState<LayoutTemplate>(template);
  const [activeTab, setActiveTab] = useState<"html" | "css">("html");
  const [previewModeLocal, setPreviewModeLocal] = useState(previewMode);
  const previewModes = modes.filter(m => !['live', 'custom'].includes(m.value)).slice(0, 4);

  function updateField<K extends keyof LayoutTemplate>(field: K, value: LayoutTemplate[K]) {
    setEditedTemplate({ ...editedTemplate, [field]: value, updatedAt: Date.now() });
  }

  function handleSave() {
    const toSave = {
      ...editedTemplate,
      id: editedTemplate.id || `custom-${Date.now()}`,
      type: "custom" as const,
    };
    onSave(toSave);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 bg-stone-900 flex"
    >
      {/* Left: Editor */}
      <div className="w-1/2 flex flex-col border-r border-stone-700">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-stone-700 bg-stone-800">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-stone-700 text-stone-400 transition-colors"
            >
              <X size={18} />
            </button>
            <input
              type="text"
              value={editedTemplate.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="bg-transparent text-white font-medium text-sm border-none outline-none focus:ring-0"
              placeholder="Template Name"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditedTemplate(template)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-400 hover:text-white transition-colors"
            >
              <RotateCcw size={14} />
              Reset
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors"
            >
              <Save size={14} />
              Save Template
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-stone-700 bg-stone-800">
          <button
            onClick={() => setActiveTab("html")}
            className={`px-4 py-2 text-xs font-medium transition-colors ${
              activeTab === "html"
                ? "text-white border-b-2 border-indigo-500"
                : "text-stone-400 hover:text-white"
            }`}
          >
            HTML
          </button>
          <button
            onClick={() => setActiveTab("css")}
            className={`px-4 py-2 text-xs font-medium transition-colors ${
              activeTab === "css"
                ? "text-white border-b-2 border-indigo-500"
                : "text-stone-400 hover:text-white"
            }`}
          >
            CSS
          </button>
        </div>

        {/* Code Editor */}
        <div className="flex-1 overflow-hidden">
          <textarea
            value={activeTab === "html" ? editedTemplate.html : editedTemplate.css}
            onChange={(e) => updateField(activeTab, e.target.value)}
            className="w-full h-full bg-stone-900 text-stone-300 font-mono text-xs p-4 resize-none outline-none leading-relaxed"
            spellCheck={false}
          />
        </div>

        {/* Variables hint */}
        <div className="px-4 py-2 bg-stone-800 border-t border-stone-700 text-xs text-stone-500">
          <span className="text-stone-400">Variables:</span>{" "}
          <code className="text-indigo-400">{"{{TITLE}}"}</code>,{" "}
          <code className="text-indigo-400">{"{{MODE_LABEL}}"}</code>,{" "}
          <code className="text-indigo-400">{"{{MESSAGE}}"}</code>,{" "}
          <code className="text-indigo-400">{"{{ICON}}"}</code>,{" "}
          <code className="text-indigo-400">{"{{#BUTTON}}...{{/BUTTON}}"}</code>,{" "}
          <code className="text-indigo-400">{"{{BUTTON_TEXT}}"}</code>,{" "}
          <code className="text-indigo-400">{"{{REDIRECT}}"}</code>
        </div>
      </div>

      {/* Right: Preview */}
      <div className="w-1/2 flex flex-col bg-black">
        {/* Preview Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-stone-800 bg-stone-900">
          <div className="flex items-center gap-2 text-stone-400">
            <Eye size={16} />
            <span className="text-xs font-medium">Live Preview</span>
          </div>
          <div className="flex items-center gap-1 bg-stone-800 rounded-lg p-0.5">
            {previewModes.map((mode) => (
              <button
                key={mode.value}
                onClick={() => setPreviewModeLocal(mode.value)}
                className={`px-2 py-1 text-[10px] font-medium rounded transition-colors ${
                  previewModeLocal === mode.value
                    ? "bg-white text-stone-900"
                    : "text-stone-400 hover:text-white"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div className="flex-1 relative">
          <iframe
            srcDoc={generatePreviewHTML(editedTemplate, previewModeLocal)}
            className="w-full h-full border-0"
            title="Live Preview"
          />
        </div>
      </div>
    </motion.div>
  );
}
