"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Sparkles, Zap, Clock, AlertTriangle, Building2, Wifi } from "lucide-react";
import { GuidedEmptyState } from "@/components/ui/empty-state";
import { useProject } from "@/contexts/project-context";
import { useToast } from "@/components/shared/toast-provider";
import type { ModeValue } from "@/types/policy";
import { modes as modeOptions } from "@/components/modes/mode-selector";

interface ProjectModesContentProps {
  onRefresh: () => void;
}

const categoryConfig = {
  status: { label: "General", icon: Zap, gradient: "from-violet-500 to-purple-600" },
  away: { label: "Away & Leave", icon: Clock, gradient: "from-sky-500 to-cyan-600" },
  work: { label: "Work", icon: Sparkles, gradient: "from-orange-500 to-amber-600" },
  issue: { label: "Incidents", icon: AlertTriangle, gradient: "from-red-500 to-rose-600" },
  business: { label: "Business", icon: Building2, gradient: "from-emerald-500 to-teal-600" },
};

export function ProjectModesContent({ onRefresh }: ProjectModesContentProps) {
  const { toast } = useToast();
  const { project, mode, setMode, saving, saveStatus, connectionState, loading } = useProject();
  const [hoveredMode, setHoveredMode] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const isConnected = connectionState === "connected";
  const isLocked = !isConnected;

  const activeMode = modeOptions.find((m) => m.value === mode);

  const modesByCategory = modeOptions.reduce((acc, m) => {
    if (!acc[m.category]) acc[m.category] = [];
    acc[m.category].push(m);
    return acc;
  }, {} as Record<string, typeof modeOptions>);

  async function handleModeChange(newMode: ModeValue) {
    if (isLocked || saving || newMode === mode) return;

    const previousMode = mode;
    const success = await setMode(newMode);
    if (success) {
      toast({
        title: `Switched to ${modeOptions.find((m) => m.value === newMode)?.label || newMode}`,
        description: "Visitors receive the updated mode immediately.",
        variant: "success",
        actionLabel: "Undo",
        onAction: () => {
          void setMode(previousMode).then((ok) => {
            if (ok) onRefresh();
          });
        },
      });
      onRefresh();
    } else {
      toast({ title: "Mode switch failed", description: "Please try again.", variant: "error" });
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded-full border-2 border-zinc-300 border-t-zinc-600 animate-spin" />
          <span className="text-sm text-zinc-500">Loading mode settings...</span>
        </div>
      </div>
    );
  }

  if (isLocked) {
    return (
      <GuidedEmptyState
        icon={Zap}
        title="Connect your site to control modes"
        steps={[
          { number: 1, text: "Go to the Keys tab" },
          { number: 2, text: "Copy the integration snippet" },
          { number: 3, text: "Add it to your site and refresh" },
        ]}
      />
    );
  }

  return (
    <div className="space-y-3.5">
      {/* SSE Connection Indicator (Debug Mode) */}
      {typeof window !== "undefined" && (window as unknown as { __SWITCHY_DASHBOARD_DEBUG__?: boolean }).__SWITCHY_DASHBOARD_DEBUG__ && (
        <div className="fixed bottom-4 right-4 z-50 bg-zinc-900 text-white text-xs font-mono p-3 rounded-lg shadow-lg">
          <div className="flex items-center gap-2 mb-1">
            <Wifi size={12} className={connectionState === "connected" ? "text-emerald-400" : "text-amber-400"} />
            <span>SSE: {connectionState}</span>
          </div>
          <div>Mode: {mode}</div>
          <div>Status: {saveStatus}</div>
        </div>
      )}

      {/* Premium Active Mode Banner */}
      {activeMode && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl"
        >
          {/* Gradient background */}
          <div className={`absolute inset-0 bg-gradient-to-r ${
            mode === "live" 
              ? "from-emerald-500 via-emerald-600 to-teal-600" 
              : mode === "maintenance"
              ? "from-amber-500 via-orange-500 to-amber-600"
              : mode === "incident" || mode === "outage"
              ? "from-red-500 via-rose-500 to-red-600"
              : "from-violet-500 via-purple-500 to-indigo-600"
          }`} />
          
          {/* Animated shine effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_3s_infinite]" />
          
          {/* Noise texture overlay */}
          <div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")" }} />

          <div className="relative px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Icon with glow */}
              <div className="relative shrink-0">
                <div className="relative w-9 h-9 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
                  {(() => {
                    const Icon = activeMode.icon;
                    return <Icon size={18} className="text-white" strokeWidth={2} />;
                  })()}
                </div>
              </div>
              
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                    {mode === "live" ? "Site is Live" : `${activeMode.label} Mode`}
                  </h3>
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                  </span>
                </div>
                <p className="text-xs text-white/80 truncate">
                  {mode === "live" 
                    ? "No overlay — visitors see your site normally" 
                    : "Visitors see the overlay when they visit your site"}
                </p>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {saveStatus === "applying" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30"
                >
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span className="text-sm font-medium text-white">Applying...</span>
                </motion.div>
              )}
              {saveStatus === "saved" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/30 backdrop-blur-sm border border-white/40"
                >
                  <Check size={16} className="text-white" />
                  <span className="text-sm font-medium text-white">Applied!</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* Category Filter Pills (keeps all modes inside a single viewport) */}
      <div className="hide-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
            activeCategory === "all"
              ? "border-[color:var(--bjork-border-strong,#d6d3d1)] bg-[var(--bjork-surface,#ffffff)] text-[color:var(--bjork-text,#1c1917)] shadow-sm"
              : "border-transparent text-[color:var(--bjork-text-muted,#78716c)] hover:bg-[var(--bjork-surface-hover,#f5f5f4)]"
          }`}
        >
          All ({modeOptions.length})
        </button>
        {Object.entries(modesByCategory).map(([category, list]) => {
          const config = categoryConfig[category as keyof typeof categoryConfig];
          const isSelected = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                isSelected
                  ? "border-[color:var(--bjork-border-strong,#d6d3d1)] bg-[var(--bjork-surface,#ffffff)] text-[color:var(--bjork-text,#1c1917)] shadow-sm"
                  : "border-transparent text-[color:var(--bjork-text-muted,#78716c)] hover:bg-[var(--bjork-surface-hover,#f5f5f4)]"
              }`}
            >
              {config?.label || category} ({list.length})
            </button>
          );
        })}
      </div>

      {/* Compact Mode Grid */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
        {(activeCategory === "all" ? modeOptions : modesByCategory[activeCategory] || []).map((m) => {
          const Icon = m.icon;
          const isActive = mode === m.value;
          const isHovered = hoveredMode === m.value;

          return (
            <motion.button
              type="button"
              key={m.value}
              onClick={() => handleModeChange(m.value)}
              disabled={saving}
              onMouseEnter={() => setHoveredMode(m.value)}
              onMouseLeave={() => setHoveredMode(null)}
              whileTap={{ scale: saving ? 1 : 0.98 }}
              className={`group relative flex cursor-pointer items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-left transition-all duration-150 ${
                isActive
                  ? `bg-white shadow-sm ring-2 ${m.activeBorder.replace("border-", "ring-")}`
                  : "bg-white/80 hover:bg-white border border-stone-200/80 hover:border-stone-300"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  isActive
                    ? `bg-gradient-to-br ${m.activeBg}`
                    : "bg-stone-100/80 group-hover:bg-stone-100"
                }`}
              >
                <Icon
                  size={16}
                  className={isActive ? m.activeText : "text-stone-500 group-hover:text-stone-700"}
                  strokeWidth={isActive ? 2.2 : 1.8}
                />
              </div>

              <span
                className={`relative z-10 min-w-0 flex-1 truncate text-xs font-semibold tracking-tight ${
                  isActive ? m.activeText : "text-stone-700 group-hover:text-stone-900"
                }`}
              >
                {m.label}
              </span>

              {isActive && (
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${m.dotColor}`}
                >
                  <Check size={10} className="text-white" strokeWidth={3} />
                </span>
              )}

              <AnimatePresence>
                {isHovered && !isActive && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-md bg-stone-900 px-2 py-1 text-[10px] font-medium text-white whitespace-nowrap z-20"
                  >
                    {m.description}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Compact info strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-stone-200/70 bg-stone-50/80 px-3.5 py-2 text-[11.5px] text-stone-600">
        <span className="inline-flex items-center gap-1.5 font-medium text-stone-700">
          <Sparkles size={13} className="text-indigo-500" />
          Real-time sync enabled — changes apply instantly with no deploy.
        </span>
        {project?.settings?.devOverlayEnabled !== true && (
          <span className="inline-flex items-center gap-1.5 text-amber-700">
            <AlertTriangle size={12} className="text-amber-500" />
            Shown on localhost by default (configure in Settings).
          </span>
        )}
      </div>
    </div>
  );
}
