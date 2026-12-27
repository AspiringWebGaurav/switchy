"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Copy, Eye, EyeOff, Loader2, X } from "lucide-react";
import { getSnippet } from "@/config/frameworks";
import { useToast } from "@/components/shared/toast-provider";

interface CreatedProject {
  id: string;
  name: string;
  publicKey: string;
}

interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (projectId?: string) => void;
}

export function CreateProjectModal({
  open,
  onClose,
  onCreated,
}: CreateProjectModalProps) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedProject | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [copiedField, setCopiedField] = useState<"snippet" | "id" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const resetState = useCallback(() => {
    setName("");
    setError(null);
    setLoading(false);
    setCreated(null);
    setShowKey(false);
    setCopiedField(null);
  }, []);

  const handleClose = useCallback(() => {
    if (loading) return;
    if (created) {
      onCreated(created.id);
    }
    resetState();
    onClose();
  }, [loading, created, onCreated, resetState, onClose]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      if (!created) inputRef.current?.focus();
    }, 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, created, handleClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter a project name.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/v1/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error?.message || body?.error || "Failed to create project.");
      }

      const project = body?.data as CreatedProject | undefined;
      if (!project?.id) {
        onCreated();
        resetState();
        onClose();
        return;
      }

      setCreated(project);
      toast({
        title: "Project created",
        description: `${project.name} is ready to integrate.`,
        variant: "success",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy(text: string, field: "snippet" | "id") {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      toast({
        title: field === "snippet" ? "Snippet copied" : "Project ID copied",
        variant: "success",
      });
      window.setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 2000);
    } catch {
      toast({ title: "Clipboard unavailable", variant: "error" });
    }
  }

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://switchyy.eu.cc";
  const maskedKey = "pk_" + "•".repeat(16);
  const realSnippet = created
    ? getSnippet("html", `${origin}/switchy.js?key=${created.publicKey}&project=${created.id}`)
    : "";
  const displaySnippet = created
    ? getSnippet(
        "html",
        `${origin}/switchy.js?key=${showKey ? created.publicKey : maskedKey}&project=${created.id}`
      )
    : "";

  return (
    <AnimatePresence onExitComplete={resetState}>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={handleClose}
            className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[3px] dark:bg-black/60"
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-project-title"
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-3 py-4 sm:px-4"
          >
            <div className="pointer-events-auto relative max-h-[90dvh] w-full max-w-[440px] overflow-y-auto rounded-2xl border border-slate-900/12 bg-white/95 p-5 shadow-[0_28px_70px_-18px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-white/12 dark:bg-[#14161c]/95 dark:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.72)] sm:p-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2
                      id="create-project-title"
                      className="text-[17px] font-bold tracking-[-0.02em] text-[#0f172a] dark:text-[#f5f5f6]"
                    >
                      {created ? `${created.name} is ready` : "New project"}
                    </h2>
                    <span className="rounded-full border border-slate-900/10 bg-slate-900/[0.04] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-slate-500 dark:border-white/10 dark:bg-white/[0.06] dark:text-zinc-400">
                      {created ? "2 / 2" : "1 / 2"}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#475569] dark:text-[#a3a3ab]">
                    {created
                      ? "Copy your snippet now or jump straight to the dashboard."
                      : "Name your app to generate your project key."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close modal"
                  className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-900/6 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {!created ? (
                  <motion.form
                    key="step-1"
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.16 }}
                    onSubmit={handleSubmit}
                    className="mt-5 space-y-4"
                  >
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label
                          htmlFor="create-project-name"
                          className="text-[12.5px] font-semibold text-[#0f172a] dark:text-[#f5f5f6]"
                        >
                          Project name
                        </label>
                        <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-zinc-500">
                          {name.length}/50
                        </span>
                      </div>
                      <input
                        ref={inputRef}
                        id="create-project-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="My Awesome App"
                        maxLength={50}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? "create-project-error" : undefined}
                        className="h-11 w-full rounded-xl border border-slate-900/12 bg-slate-900/[0.025] px-3.5 text-[14px] text-[#0f172a] outline-none transition-all placeholder:text-slate-400 focus:border-[#7aa7d6] focus:bg-white focus:ring-[3px] focus:ring-[#7aa7d6]/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f5f5f6] dark:placeholder:text-zinc-500 dark:focus:border-[#b8d0e8] dark:focus:bg-[#1a1d26] dark:focus:ring-[#b8d0e8]/20"
                      />
                      {error && (
                        <p id="create-project-error" role="alert" className="mt-1.5 text-[12.5px] font-medium text-rose-500">
                          {error}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-full border border-slate-900/12 px-5 text-[13.5px] font-semibold text-[#475569] transition-colors hover:bg-slate-900/[0.04] hover:text-[#0f172a] disabled:opacity-50 dark:border-white/12 dark:text-[#a3a3ab] dark:hover:bg-white/[0.06] dark:hover:text-white sm:min-h-[42px] sm:flex-none"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={loading || !name.trim()}
                        className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0f172a] px-6 text-[13.5px] font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#f4f4f5] dark:text-[#0b0b0d] sm:min-h-[42px] sm:flex-none"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Creating...</span>
                          </>
                        ) : (
                          <>
                            <span>Create Project</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.18 }}
                    className="mt-5 space-y-3.5"
                  >
                    {/* Project ID row */}
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-900/10 bg-slate-900/[0.03] px-3 py-2 dark:border-white/10 dark:bg-white/[0.04]">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-400 dark:text-zinc-500">
                          Project ID
                        </p>
                        <code className="block truncate font-mono text-[12.5px] font-medium text-[#0f172a] dark:text-[#f5f5f6]">
                          {created.id}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopy(created.id, "id")}
                        aria-label="Copy project ID"
                        className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-900/10 text-slate-500 transition-colors hover:bg-slate-900/5 hover:text-[#0f172a] dark:border-white/10 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                      >
                        {copiedField === "id" ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {/* Tailored install snippet */}
                    <div className="rounded-xl border border-slate-900/10 bg-slate-900/[0.03] p-3 dark:border-white/10 dark:bg-white/[0.04]">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-[11.5px] font-semibold text-[#0f172a] dark:text-[#f5f5f6]">
                          Script snippet
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowKey((v) => !v)}
                          className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-500 hover:text-[#0f172a] dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                        >
                          {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          {showKey ? "Hide key" : "Show key"}
                        </button>
                      </div>
                      <pre className="max-h-[116px] overflow-auto rounded-lg border border-slate-900/8 bg-white/80 p-2.5 font-mono text-[11.5px] leading-relaxed text-slate-700 dark:border-white/8 dark:bg-[#0d0f14] dark:text-zinc-300">
                        {displaySnippet}
                      </pre>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleCopy(realSnippet, "snippet")}
                        className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-900/12 px-4 text-[13px] font-semibold text-[#0f172a] transition-colors hover:bg-slate-900/[0.05] dark:border-white/12 dark:text-[#f5f5f6] dark:hover:bg-white/[0.08] sm:min-h-[42px] sm:flex-none"
                      >
                        {copiedField === "snippet" ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        {copiedField === "snippet" ? "Copied" : "Copy Snippet"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onCreated(created.id);
                          resetState();
                          onClose();
                        }}
                        className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0f172a] px-6 text-[13.5px] font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98] dark:bg-[#f4f4f5] dark:text-[#0b0b0d] sm:min-h-[42px] sm:flex-none"
                      >
                        Open Project
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
