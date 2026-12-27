"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Wifi, Sliders, Key, Trash2, Power, Check, Zap, Copy, CheckCircle2, RotateCw, Code2, ChevronLeft, ChevronRight, Search, X, Loader2, AlertCircle, Sparkles, Eye, EyeOff } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmModal } from "@/components/shared/confirm-modal";
import { frameworks, getSnippet, getAiPrompt, type FrameworkId } from "@/config/frameworks";
import { FrameworkIcon } from "@/components/ui/framework-icon";
import { useSmartSearch } from "@/hooks/use-smart-search";
import { MaskedKey } from "@/components/ui/masked-key";
import { useToast } from "@/components/shared/toast-provider";

interface Project {
  id: string;
  name: string;
  publicKey: string;
  mode: string;
  createdAt: number;
  updatedAt: number;
  enabled?: boolean;
  detected?: boolean;
}

interface ProjectOverviewProps {
  project: Project;
  onRefresh: () => void;
  onNavigateToModes?: () => void;
}

type ConnectionState = "waiting" | "detected" | "connected" | "disconnected";

const modeLabels: Record<string, { label: string; color: string }> = {
  live: { label: "Live", color: "success" },
  maintenance: { label: "Maintenance", color: "warning" },
  custom: { label: "Custom", color: "info" },
};

export function ProjectOverview({ project, onRefresh, onNavigateToModes }: ProjectOverviewProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [toggling, setToggling] = useState(false);
  const [optimisticEnabled, setOptimisticEnabled] = useState<boolean | undefined>(undefined);
  const [deleting, setDeleting] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [appUrl, setAppUrl] = useState("");
  const [copiedFor, setCopiedFor] = useState<FrameworkId | null>(null);
  const [promptCopiedFor, setPromptCopiedFor] = useState<FrameworkId | null>(null);
  const [selectedFramework, setSelectedFramework] = useState<FrameworkId>("html");
  const copied = copiedFor === selectedFramework;
  const promptCopied = promptCopiedFor === selectedFramework;
  const [slideIndex, setSlideIndex] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showSetupBanner, setShowSetupBanner] = useState(false);
  const [showOnboardingKey, setShowOnboardingKey] = useState(false);
  const [checkingConnection, setCheckingConnection] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Smart search with Trie, fuzzy matching, and suggestions
  const frameworkLabels = useMemo(() => frameworks.map(f => f.label), []);
  const search = useSmartSearch({
    items: frameworkLabels,
    debounceMs: 150,
    maxSuggestions: 5,
  });

  useEffect(() => {
    const t = setTimeout(() => setAppUrl(window.location.origin), 0);
    return () => clearTimeout(t);
  }, []);

  // Setup banner: show for 30s after first activation, then hide forever
  useEffect(() => {
    const key = `setup-banner-seen-${project.id}`;
    const seen = localStorage.getItem(key);

    if (project.enabled === true && !seen) {
      const showTimer = setTimeout(() => setShowSetupBanner(true), 0);
      localStorage.setItem(key, "1");
      const timer = setTimeout(() => setShowSetupBanner(false), 30000);
      return () => {
        clearTimeout(showTimer);
        clearTimeout(timer);
      };
    }
  }, [project.id, project.enabled]);

  const effectiveEnabled = optimisticEnabled !== undefined ? optimisticEnabled : project.enabled;
  const connectionState: ConnectionState = effectiveEnabled === true
    ? "connected"
    : effectiveEnabled === false
    ? "disconnected"
    : project.detected
    ? "detected"
    : "waiting";

  const modeInfo = modeLabels[project.mode] || modeLabels.live;
  const isOnboarding = connectionState === "waiting" || connectionState === "detected";

  const scriptUrl = `${appUrl}/switchy.js?key=${project.publicKey}&project=${project.id}`;

  // Intelligent filtering based on search results
  const filteredFrameworks = useMemo(() => {
    if (!search.query.trim()) return frameworks;
    if (search.results.matches.length > 0) {
      const matchedLabels = new Set(search.results.matches.map(m => m.item.toLowerCase()));
      return frameworks.filter(fw => matchedLabels.has(fw.label.toLowerCase()));
    }
    return frameworks.filter(fw => 
      fw.label.toLowerCase().includes(search.query.toLowerCase())
    );
  }, [search.query, search.results.matches]);

  const ITEMS_PER_PAGE = 5;
  const maxSlideIndex = Math.max(0, Math.ceil(filteredFrameworks.length / ITEMS_PER_PAGE) - 1);
  const visibleFrameworks = filteredFrameworks.slice(slideIndex * ITEMS_PER_PAGE, (slideIndex + 1) * ITEMS_PER_PAGE);

  // Reset slide index when search changes
  useEffect(() => {
    const t = setTimeout(() => setSlideIndex(0), 0);
    return () => clearTimeout(t);
  }, [search.query]);

  // Auto-select first matching framework
  useEffect(() => {
    if (filteredFrameworks.length > 0 && search.query.trim()) {
      const firstMatch = filteredFrameworks[0];
      if (firstMatch && firstMatch.id !== selectedFramework) {
        const t = setTimeout(() => setSelectedFramework(firstMatch.id), 0);
        return () => clearTimeout(t);
      }
    }
  }, [filteredFrameworks, search.query, selectedFramework]);

  // Handle suggestion selection
  const handleSelectSuggestion = useCallback((suggestion: string) => {
    search.selectSuggestion(suggestion);
    setShowSuggestions(false);
    const matchingFw = frameworks.find(f => f.label.toLowerCase() === suggestion.toLowerCase());
    if (matchingFw) {
      setSelectedFramework(matchingFw.id);
    }
  }, [search]);

  // Handle search reset
  const handleResetSearch = useCallback(() => {
    search.reset();
    setShowSuggestions(false);
    setSlideIndex(0);
  }, [search]);

  const currentFramework = frameworks.find(f => f.id === selectedFramework)!;
  const maskedKey = project.publicKey.startsWith("pk_")
    ? `pk_${"•".repeat(20)}`
    : "•".repeat(Math.min(project.publicKey.length || 20, 24));
  const displayScriptUrl = `${appUrl}/switchy.js?key=${showOnboardingKey ? project.publicKey : maskedKey}&project=${project.id}`;
  const currentSnippet = getSnippet(selectedFramework, scriptUrl);
  const displaySnippet = getSnippet(selectedFramework, displayScriptUrl);

  async function handleToggleConnection(enable: boolean) {
    const previous = effectiveEnabled;
    setOptimisticEnabled(enable);
    setToggling(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/v1/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: enable }),
      });
      if (!res.ok) {
        setOptimisticEnabled(previous);
        const body = await res.json().catch(() => ({}));
        const msg = body?.error?.message || body?.message || "Failed to update connection state.";
        setActionError(msg);
        toast({ title: "Connection update failed", description: msg, variant: "error" });
        return;
      }
      toast({
        title: enable ? "Project live" : "Project paused",
        description: enable ? "Overlay connection resumed." : "Overlay paused for visitors.",
        variant: "success",
        actionLabel: "Undo",
        onAction: () => {
          void handleToggleConnection(!enable);
        },
      });
      onRefresh();
    } catch {
      setOptimisticEnabled(previous);
      setActionError("Network error while updating connection state.");
      toast({ title: "Network error", description: "Could not reach server.", variant: "error" });
    } finally {
      setToggling(false);
    }
  }

  async function handleCheckConnection() {
    setCheckingConnection(true);
    setActionError(null);
    try {
      await Promise.resolve(onRefresh());
    } finally {
      setTimeout(() => setCheckingConnection(false), 450);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/v1/projects/${project.id}`, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setActionError(body?.error?.message || body?.message || "Failed to delete project.");
        return;
      }
      router.push("/dashboard");
      onRefresh();
    } catch {
      setActionError("Network error while deleting project.");
    } finally {
      setDeleting(false);
      setDeleteModalOpen(false);
    }
  }

  function handleCopyScript() {
    const fw = selectedFramework;
    navigator.clipboard.writeText(currentSnippet);
    setCopiedFor(fw);
    setTimeout(() => setCopiedFor((prev) => (prev === fw ? null : prev)), 2000);
  }

  const currentAiPrompt = useMemo(
    () =>
      getAiPrompt(selectedFramework, {
        projectName: project.name,
        projectId: project.id,
        publicKey: project.publicKey,
        scriptUrl,
        appUrl,
      }),
    [selectedFramework, project.name, project.id, project.publicKey, scriptUrl, appUrl],
  );

  function handleCopyAiPrompt() {
    const fw = selectedFramework;
    navigator.clipboard.writeText(currentAiPrompt);
    setPromptCopiedFor(fw);
    setTimeout(() => setPromptCopiedFor((prev) => (prev === fw ? null : prev)), 2200);
  }

  // Onboarding Flow - Compact Zero-Scroll Guided Layout
  if (isOnboarding) {
    return (
      <div className="flex flex-col gap-3">
        {/* Inline Error Banner */}
        <AnimatePresence>
          {actionError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="flex items-center justify-between gap-2 rounded-[12px] border border-[color:var(--blk-error-soft)] bg-[var(--blk-error-soft)] px-3.5 py-2 text-[12.5px] font-medium text-[color:var(--blk-error)]"
            >
              <span className="flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                {actionError}
              </span>
              <button
                type="button"
                onClick={() => setActionError(null)}
                aria-label="Dismiss error"
                className="cursor-pointer rounded p-0.5 hover:bg-black/5"
              >
                <X size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact Header with 3-step micro-indicator & action buttons */}
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] px-4 py-3 shadow-[var(--bjork-shadow-surface)]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[color:var(--bjork-accent-muted)] bg-[var(--bjork-accent-soft)]">
              <Code2 size={17} className="text-[color:var(--blk-accent-ink)]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[14px] font-semibold text-[color:var(--bjork-text)]">
                  Connect your site
                </h2>
                <StatusBadge
                  variant={connectionState === "detected" ? "success" : "neutral"}
                  label={connectionState === "detected" ? "Detected" : "Waiting for script"}
                  size="sm"
                  pulse={connectionState === "detected"}
                />
              </div>
              <p className="mt-0.5 text-[11.5px] text-[color:var(--bjork-text-muted)]">
                1. Pick framework &nbsp;→&nbsp; 2. Paste in{" "}
                <code className="font-mono text-[11px]">{currentFramework.file}</code> &nbsp;→&nbsp; 3. Verify & activate
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCheckConnection}
              disabled={checkingConnection || toggling}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] px-3 text-[12px] font-medium text-[color:var(--bjork-text-medium)] shadow-[var(--bjork-shadow-soft)] transition-colors hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)] disabled:opacity-50"
            >
              <RotateCw size={13} className={checkingConnection ? "animate-spin" : ""} />
              <span>{checkingConnection ? "Checking..." : "Check connection"}</span>
            </button>

            {connectionState === "detected" && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => handleToggleConnection(true)}
                disabled={toggling}
                whileTap={{ scale: 0.98 }}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] bg-[var(--blk-success)] px-3.5 text-[12px] font-semibold text-white shadow-sm transition-all hover:brightness-105 disabled:opacity-50"
              >
                <Zap size={13} />
                {toggling ? "Activating..." : "Activate"}
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Framework Selector with Smart Search */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="rounded-[16px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] p-3 shadow-[var(--bjork-shadow-surface)]"
        >
          {/* Smart Search */}
          <div className="relative mb-2.5">
            <div className="relative">
              {search.isSearching ? (
                <Loader2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--blk-accent-ink)] animate-spin" />
              ) : (
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--bjork-text-soft)]" />
              )}
              <input
                type="text"
                placeholder="Search framework (Next.js, React, Vue, HTML...)"
                value={search.query}
                onChange={(e) => search.setQuery(e.target.value)}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className={`h-9 w-full rounded-[10px] border bg-[var(--bjork-field)] pl-9 pr-9 text-[13px] text-[color:var(--bjork-text)] outline-none transition-all placeholder:text-[color:var(--bjork-text-soft)] ${
                  !search.results.isSupported && search.query.trim()
                    ? "border-[color:var(--blk-warning)] focus:ring-2 focus:ring-[color:var(--blk-warning-soft)]"
                    : "border-[color:var(--bjork-border)] focus:border-[color:var(--bjork-accent)] focus:ring-2 focus:ring-[color:var(--bjork-accent-soft)]"
                }`}
              />
              {search.query && (
                <button
                  type="button"
                  onClick={handleResetSearch}
                  aria-label="Clear framework search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-[color:var(--bjork-text-soft)] transition-colors hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)]"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Suggestions Dropdown */}
            <AnimatePresence>
              {showSuggestions && search.suggestions.length > 0 && search.query.trim() && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-[11px] border border-[color:var(--bjork-border)] bg-[var(--bjork-menu)] shadow-lg"
                >
                  {search.suggestions.map((suggestion, idx) => {
                    const fw = frameworks.find(f => f.label === suggestion);
                    return (
                      <button
                        type="button"
                        key={suggestion}
                        onClick={() => handleSelectSuggestion(suggestion)}
                        className={`flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-[13px] transition-colors hover:bg-[var(--bjork-surface-hover)] ${
                          idx === 0 ? "bg-[var(--bjork-panel)]" : ""
                        }`}
                      >
                        {fw && <FrameworkIcon svg={fw.svg} hex={fw.hex} size={16} />}
                        <span className="font-medium text-[color:var(--bjork-text)]">{suggestion}</span>
                        {idx === 0 && (
                          <span className="ml-auto text-[11px] font-medium text-[color:var(--blk-accent-ink)]">Best match</span>
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {/* "Did you mean?" / Unsupported Messages */}
            <AnimatePresence>
              {search.results.message && search.query.trim() && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2"
                >
                  <div className={`flex items-start gap-2 rounded-[10px] px-3 py-2 text-[12.5px] ${
                    search.results.isSupported
                      ? "bg-[var(--bjork-accent-soft)] text-[color:var(--blk-accent-ink)]"
                      : "bg-[var(--blk-warning-soft)] text-[color:var(--blk-warning)]"
                  }`}>
                    {search.results.isSupported ? (
                      <Sparkles size={14} className="mt-0.5 shrink-0" />
                    ) : (
                      <AlertCircle size={14} className="mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1">
                      <p>{search.results.message}</p>
                      {search.results.suggestion && (
                        <button
                          type="button"
                          onClick={() => handleSelectSuggestion(search.results.suggestion!)}
                          className="mt-0.5 cursor-pointer text-[11.5px] font-semibold underline underline-offset-2 hover:no-underline"
                        >
                          Use {search.results.suggestion} instead
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Framework Carousel */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSlideIndex(Math.max(0, slideIndex - 1))}
              disabled={slideIndex === 0}
              aria-label="Previous frameworks"
              className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[9px] border border-[color:var(--bjork-border)] p-2 text-[color:var(--bjork-text-muted)] transition-all hover:bg-[var(--bjork-surface-hover)] disabled:cursor-not-allowed disabled:opacity-30 sm:min-h-[38px] sm:min-w-[38px]"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="hide-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto sm:overflow-hidden">
              {visibleFrameworks.map((fw) => (
                <button
                  type="button"
                  key={fw.id}
                  onClick={() => setSelectedFramework(fw.id)}
                  className={`flex min-h-[44px] min-w-[108px] flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] px-3 py-2 text-[13px] font-medium transition-all sm:min-h-[38px] sm:min-w-0 sm:shrink ${
                    selectedFramework === fw.id
                      ? "border border-[color:var(--bjork-accent-muted)] bg-[var(--bjork-accent-soft)] text-[color:var(--blk-accent-ink)] shadow-[var(--bjork-shadow-soft)]"
                      : "border border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] text-[color:var(--bjork-text-medium)] hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)]"
                  }`}
                >
                  <FrameworkIcon svg={fw.svg} hex={fw.hex} size={17} />
                  <span className="truncate">{fw.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSlideIndex(Math.min(maxSlideIndex, slideIndex + 1))}
              disabled={slideIndex >= maxSlideIndex}
              aria-label="Next frameworks"
              className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[9px] border border-[color:var(--bjork-border)] p-2 text-[color:var(--bjork-text-muted)] transition-all hover:bg-[var(--bjork-surface-hover)] disabled:cursor-not-allowed disabled:opacity-30 sm:min-h-[38px] sm:min-w-[38px]"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {maxSlideIndex > 0 && (
            <div className="mt-2 flex justify-center gap-1">
              {Array.from({ length: maxSlideIndex + 1 }).map((_, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label={`Framework page ${i + 1}`}
                  onClick={() => setSlideIndex(i)}
                  className={`h-1 cursor-pointer rounded-full transition-all ${
                    i === slideIndex ? "w-4 bg-[var(--bjork-accent)]" : "w-2 bg-[color:var(--bjork-border-strong)]"
                  }`}
                />
              ))}
            </div>
          )}
        </motion.div>

        {/* Code Snippet (masked key by default, Copy copies real snippet) */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className={`rounded-[16px] border p-3.5 shadow-[var(--bjork-shadow-surface)] ${
            connectionState === "detected"
              ? "border-[color:var(--blk-success-soft)] bg-[var(--blk-success-soft)]/30"
              : "border-[color:var(--bjork-border)] bg-[var(--bjork-surface)]"
          }`}
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold text-[color:var(--bjork-text)]">
                {currentFramework.label}
              </span>
              <code className="rounded-[6px] bg-[var(--bjork-panel)] px-1.5 py-0.5 font-mono text-[11px] text-[color:var(--bjork-text-muted)]">
                {currentFramework.file}
              </code>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowOnboardingKey((v) => !v)}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] px-2.5 text-[11.5px] font-medium text-[color:var(--bjork-text-medium)] transition-colors hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)]"
              >
                {showOnboardingKey ? <EyeOff size={13} /> : <Eye size={13} />}
                <span>{showOnboardingKey ? "Hide key" : "Reveal key"}</span>
              </button>
              <motion.button
                type="button"
                onClick={handleCopyAiPrompt}
                whileTap={{ scale: 0.97 }}
                title={`Copy dynamic ${currentFramework.label} AI prompt for installing Switchy mode switching`}
                className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] border px-2.5 text-[11.5px] font-medium transition-all ${
                  promptCopied
                    ? "border-[color:var(--blk-success-soft)] bg-[var(--blk-success-soft)] text-[color:var(--blk-success)]"
                    : "border-[color:var(--bjork-accent-muted)] bg-[var(--bjork-accent-soft)] text-[color:var(--blk-accent-ink)] hover:brightness-95"
                }`}
              >
                {promptCopied ? <Check size={13} /> : <Sparkles size={13} />}
                <span>{promptCopied ? "Prompt copied!" : "Copy AI prompt for mode install"}</span>
              </motion.button>
              <motion.button
                type="button"
                onClick={handleCopyScript}
                whileTap={{ scale: 0.97 }}
                className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[11.5px] font-semibold transition-all ${
                  copied
                    ? "bg-[var(--blk-success)] text-white"
                    : "bg-[var(--blk-accent-fill)] text-[color:var(--blk-accent-fill-ink)] hover:brightness-105"
                }`}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Copied!" : "Copy snippet"}
              </motion.button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.pre
              key={`${selectedFramework}-${showOnboardingKey ? "shown" : "masked"}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              className="max-h-[168px] overflow-x-auto overflow-y-auto whitespace-pre-wrap rounded-[11px] border border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] p-3 font-mono text-[12.5px] leading-relaxed text-[color:var(--bjork-text-medium)]"
            >
              {displaySnippet}
            </motion.pre>
          </AnimatePresence>
        </motion.div>

        <ConfirmModal
          open={deleteModalOpen}
          title="Delete Project"
          message={`This permanently deletes "${project.name}" and cannot be undone.`}
          warning="All API keys for this project will stop working immediately. Any sites using these keys will lose connection."
          confirmLabel="Delete Project"
          cancelLabel="Cancel"
          variant="danger"
          loading={deleting}
          requireConfirmText={project.name}
          onConfirm={handleDelete}
          onCancel={() => setDeleteModalOpen(false)}
        />
      </div>
    );
  }

  // Connected/Disconnected State - Normal Dashboard View
  return (
    <div className="space-y-5">
      {/* Setup Complete Banner - shows for 30s after first activation */}
      <AnimatePresence>
        {showSetupBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-4 rounded-[16px] border border-[color:var(--blk-success-soft)] bg-[var(--blk-success-soft)] px-5 py-4"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--blk-success)] text-white">
              <CheckCircle2 size={20} />
            </div>
            <div className="flex-1">
              <p className="text-base font-medium text-[color:var(--bjork-text)]">Setup Complete</p>
              <p className="text-sm text-[color:var(--bjork-text-muted)]">Your site is integrated and ready to use</p>
            </div>
            <StatusBadge
              variant="success"
              label="Active"
              pulse
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {/* Connection */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-[16px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] p-5 shadow-[var(--bjork-shadow-surface)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-[color:var(--bjork-text-muted)]">
                Connection
              </p>
              <p className="mt-2.5 text-[24px] font-semibold leading-none tracking-[-0.03em] text-[color:var(--bjork-text)]">
                {connectionState === "connected" ? "Active" : "Paused"}
              </p>
              <p className="mt-2.5">
                <span
                  className={
                    connectionState === "connected"
                      ? "inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--blk-success-soft)] px-2 py-[2px] font-mono text-[11px] font-medium text-[color:var(--blk-success)]"
                      : "inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--bjork-surface-active)] px-2 py-[2px] font-mono text-[11px] font-medium text-[color:var(--bjork-text-muted)]"
                  }
                >
                  <span
                    className={
                      connectionState === "connected"
                        ? "h-1.5 w-1.5 rounded-full bg-[var(--blk-success)]"
                        : "h-1.5 w-1.5 rounded-full bg-[var(--bjork-text-soft)]"
                    }
                  />
                  {connectionState === "connected" ? "LIVE" : "OFFLINE"}
                </span>
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-[color:var(--blk-success-soft)] bg-[var(--blk-success-soft)]">
              <Wifi size={18} className="text-[color:var(--blk-success)]" />
            </div>
          </div>
        </motion.div>

        {/* Mode */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-[16px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] p-5 shadow-[var(--bjork-shadow-surface)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-[color:var(--bjork-text-muted)]">
                Current Mode
              </p>
              <p className="mt-2.5 text-[24px] font-semibold leading-none tracking-[-0.03em] text-[color:var(--bjork-text)]">
                {modeInfo.label}
              </p>
              <div className="mt-2.5">
                {onNavigateToModes && (
                  <motion.button
                    type="button"
                    onClick={onNavigateToModes}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[7px] border border-[color:var(--bjork-accent-muted)] bg-[var(--bjork-accent-soft)] px-2.5 py-1 text-[11.5px] font-medium text-[color:var(--blk-accent-ink)] transition-colors hover:brightness-95"
                  >
                    Change mode
                  </motion.button>
                )}
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-[color:var(--blk-info-soft)] bg-[var(--blk-info-soft)]">
              <Sliders size={18} className="text-[color:var(--blk-info)]" />
            </div>
          </div>
        </motion.div>

        {/* Public Key */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-[16px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] p-5 shadow-[var(--bjork-shadow-surface)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-medium text-[color:var(--bjork-text-muted)]">
                Public Key
              </p>
              <div className="mt-2">
                <MaskedKey value={project.publicKey} variant="field" />
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-[color:var(--bjork-accent-muted)] bg-[var(--bjork-accent-soft)]">
              <Key size={18} className="text-[color:var(--blk-accent-ink)]" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-wrap gap-2.5"
      >
        {connectionState === "connected" && (
          <motion.button
            type="button"
            onClick={() => handleToggleConnection(false)}
            disabled={toggling}
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-[color:var(--blk-error-soft)] bg-[var(--blk-error-soft)] px-4 text-[13px] font-medium text-[color:var(--blk-error)] shadow-[var(--bjork-shadow-soft)] transition-all hover:brightness-95 disabled:opacity-50"
          >
            <Power size={14} />
            {toggling ? "..." : "Pause Connection"}
          </motion.button>
        )}

        {connectionState === "disconnected" && (
          <motion.button
            type="button"
            onClick={() => handleToggleConnection(true)}
            disabled={toggling}
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--blk-success)] px-4 text-[13px] font-medium text-white shadow-[var(--bjork-shadow-soft)] transition-all hover:brightness-105 disabled:opacity-50"
          >
            <RotateCw size={14} className={toggling ? "animate-spin" : ""} />
            {toggling ? "..." : "Resume Connection"}
          </motion.button>
        )}

        <motion.button
          type="button"
          onClick={() => setDeleteModalOpen(true)}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.985 }}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] px-4 text-[13px] font-medium text-[color:var(--bjork-text-muted)] shadow-[var(--bjork-shadow-soft)] transition-all hover:border-[color:var(--blk-error-soft)] hover:bg-[var(--blk-error-soft)] hover:text-[color:var(--blk-error)]"
        >
          <Trash2 size={14} />
          Delete Project
        </motion.button>
      </motion.div>

      <ConfirmModal
        open={deleteModalOpen}
        title="Delete Project"
        message={`This permanently deletes "${project.name}" and cannot be undone.`}
        warning="All API keys for this project will stop working immediately. Any sites using these keys will lose connection."
        confirmLabel="Delete Project"
        cancelLabel="Cancel"
        variant="danger"
        loading={deleting}
        requireConfirmText={project.name}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
