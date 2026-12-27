"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X, Key } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  warning?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "default";
  loading?: boolean;
  /** GitHub/Vercel-style repeat-to-confirm text (e.g. exact project name). */
  requireConfirmText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  warning,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  loading = false,
  requireConfirmText,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const isDanger = variant === "danger";
  const [typedText, setTypedText] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  const handleClose = () => {
    if (loading) return;
    setTypedText("");
    onCancel();
  };

  const handleConfirm = () => {
    if (confirmDisabled) return;
    onConfirm();
  };

  const confirmMatches =
    !requireConfirmText || typedText.trim() === requireConfirmText.trim();
  const confirmDisabled = loading || !confirmMatches;

  return (
    <AnimatePresence onExitComplete={() => setTypedText("")}>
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
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-3 py-4 sm:px-4"
          >
            <div className="pointer-events-auto max-h-[90dvh] w-full max-w-[420px] overflow-y-auto rounded-2xl border border-slate-900/12 bg-white/95 p-5 shadow-[0_28px_70px_-18px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-white/12 dark:bg-[#14161c]/95 dark:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.72)] sm:p-6">
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isDanger
                      ? "bg-rose-500/12 text-rose-600 dark:text-rose-400"
                      : "bg-[#7aa7d6]/15 text-[#3b6da3] dark:bg-[#b8d0e8]/15 dark:text-[#b8d0e8]"
                  }`}
                >
                  <AlertTriangle className="h-[18px] w-[18px]" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2
                      id="confirm-modal-title"
                      className="text-[16px] font-bold tracking-[-0.015em] text-[#0f172a] dark:text-[#f5f5f6]"
                    >
                      {title}
                    </h2>
                    <button
                      type="button"
                      onClick={handleClose}
                      aria-label="Close dialog"
                      className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-900/6 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#475569] dark:text-[#a3a3ab]">
                    {message}
                  </p>
                </div>
              </div>

              {warning && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
                  <Key className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <p className="text-[12.5px] font-medium leading-relaxed text-amber-800 dark:text-amber-300">
                    {warning}
                  </p>
                </div>
              )}

              {requireConfirmText && (
                <div className="mt-4">
                  <label
                    htmlFor="confirm-repeat-input"
                    className="block text-[12.5px] text-[#475569] dark:text-[#a3a3ab]"
                  >
                    Type{" "}
                    <code className="select-all rounded border border-slate-900/10 bg-slate-900/[0.04] px-1.5 py-0.5 font-mono text-[12px] font-semibold text-[#0f172a] dark:border-white/10 dark:bg-white/[0.06] dark:text-white">
                      {requireConfirmText}
                    </code>{" "}
                    to confirm:
                  </label>
                  <input
                    id="confirm-repeat-input"
                    type="text"
                    value={typedText}
                    onChange={(e) => setTypedText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !confirmDisabled) {
                        e.preventDefault();
                        handleConfirm();
                      }
                    }}
                    placeholder={requireConfirmText}
                    autoComplete="off"
                    autoFocus
                    className="mt-2 h-11 w-full rounded-xl border border-slate-900/12 bg-slate-900/[0.025] px-3.5 font-mono text-[13px] text-[#0f172a] outline-none transition-all placeholder:text-slate-400 focus:border-rose-500 focus:ring-[3px] focus:ring-rose-500/15 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f5f5f6] dark:placeholder:text-zinc-500"
                  />
                </div>
              )}

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={loading}
                  className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-full border border-slate-900/12 px-5 text-[13.5px] font-semibold text-[#475569] transition-colors hover:bg-slate-900/[0.04] hover:text-[#0f172a] disabled:opacity-50 dark:border-white/12 dark:text-[#a3a3ab] dark:hover:bg-white/[0.06] dark:hover:text-white sm:min-h-[42px] sm:flex-none"
                >
                  {cancelLabel}
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={confirmDisabled}
                  className={`inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-full px-6 text-[13.5px] font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[42px] sm:flex-none ${
                    isDanger
                      ? "bg-[#dc2626] hover:bg-[#b91c1c]"
                      : "bg-[#0f172a] hover:opacity-90 dark:bg-[#f4f4f5] dark:text-[#0b0b0d]"
                  }`}
                >
                  {loading ? "Processing..." : confirmLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
