"use client";

import { useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import {
  AlertTriangle,
  Database,
  Download,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useToast } from "@/components/shared/toast-provider";
import type {
  BackupFilePayload,
  RestoreMode,
  RestorePreview,
  RestoreResult,
} from "@/types/backup";

interface BackupRestorePanelProps {
  projectId: string;
  projectName: string;
  onRestored?: () => void;
}

function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function BackupRestorePanel({
  projectId,
  projectName,
  onRestored,
}: BackupRestorePanelProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [exporting, setExporting] = useState<"plain" | "encrypted" | null>(null);
  const [restoreMode, setRestoreMode] = useState<RestoreMode>("merge");
  const [includeAuditLogs, setIncludeAuditLogs] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [parsedSnapshot, setParsedSnapshot] = useState<BackupFilePayload | null>(null);
  const [preview, setPreview] = useState<RestorePreview | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, rgba(99, 102, 241, 0.08), transparent 70%)`;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  async function handleExport(format: "plain" | "encrypted") {
    setExporting(format);
    setLocalError(null);
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/backup?format=${format}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg = body?.error?.message || body?.message || "Failed to export backup.";
        setLocalError(msg);
        toast({ title: "Backup failed", description: msg, variant: "error" });
        return;
      }

      const data = await res.json();
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const safeName =
        projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
        projectId;
      const ext = format === "encrypted" ? "enc.json" : "json";
      downloadJson(data, `switchy-${safeName}-${stamp}.${ext}`);

      toast({
        title: format === "encrypted" ? "Encrypted backup downloaded" : "Backup downloaded",
        description: "SHA-256 integrity checksum included.",
        variant: "success",
      });
    } catch {
      const msg = "Network error while exporting backup.";
      setLocalError(msg);
      toast({ title: "Backup failed", description: msg, variant: "error" });
    } finally {
      setExporting(null);
    }
  }

  async function runPreview(
    snapshot: BackupFilePayload,
    mode: RestoreMode,
    audit: boolean
  ) {
    setPreviewing(true);
    setLocalError(null);
    setPreview(null);
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "preview",
          mode,
          snapshot,
          includeAuditLogs: audit,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = body?.error?.message || body?.message || "Could not validate backup file.";
        setLocalError(msg);
        return;
      }
      setPreview(body.data.preview as RestorePreview);
    } catch {
      setLocalError("Network error while validating backup snapshot.");
    } finally {
      setPreviewing(false);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalError(null);
    setSelectedFileName(file.name);

    try {
      const text = await file.text();
      const json = JSON.parse(text) as BackupFilePayload;
      setParsedSnapshot(json);
      await runPreview(json, restoreMode, includeAuditLogs);
    } catch {
      setParsedSnapshot(null);
      setPreview(null);
      setLocalError("Selected file is not valid JSON.");
    }
  }

  async function handleApplyRestore() {
    if (!parsedSnapshot) return;
    setRestoring(true);
    setLocalError(null);
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "apply",
          mode: restoreMode,
          snapshot: parsedSnapshot,
          includeAuditLogs,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = body?.error?.message || body?.message || "Restore failed.";
        setLocalError(msg);
        toast({ title: "Restore failed", description: msg, variant: "error" });
        return;
      }

      const result = body.data as RestoreResult;
      // Automatically download pre-restore safety snapshot
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      downloadJson(
        result.safetySnapshot,
        `switchy-pre-restore-safety-${projectId}-${stamp}.json`
      );

      setPreview(null);
      setParsedSnapshot(null);
      setSelectedFileName(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      toast({
        title: "Database restored",
        description: `Applied ${result.applied.totalChanges} change(s) in ${result.mode} mode. A pre-restore safety backup was downloaded.`,
        variant: "success",
        durationMs: 6500,
      });
      onRestored?.();
    } catch {
      const msg = "Network error while restoring backup.";
      setLocalError(msg);
      toast({ title: "Restore failed", description: msg, variant: "error" });
    } finally {
      setRestoring(false);
    }
  }

  const totalRow = (label: string, counts: { create: number; update: number; delete: number; unchanged: number }) => (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] px-3 py-2 text-xs">
      <span className="font-medium text-[color:var(--bjork-text)]">{label}</span>
      <span className="font-mono text-[11px] text-[color:var(--bjork-text-muted)]">
        +{counts.create} new · ~{counts.update} upd · -{counts.delete} del · {counts.unchanged} same
      </span>
    </div>
  );

  return (
    <div
      onMouseMove={handleMouseMove}
      className="group relative mt-5 overflow-hidden rounded-[18px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] p-4 shadow-[var(--bjork-shadow-surface)] sm:p-5"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: spotlight }}
      />

      <div className="relative z-10 space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[color:var(--bjork-accent-muted)] bg-[var(--bjork-accent-soft)]">
              <Database className="h-5 w-5 text-[color:var(--blk-accent-ink)]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold text-[color:var(--bjork-text)]">
                Backup & Restore
              </h3>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[color:var(--bjork-text-muted)]">
                Export checksummed snapshots of this project or restore safely with dry-run preview and an automatic pre-restore safety backup.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] px-2.5 py-1 font-mono text-[11px] text-[color:var(--bjork-text-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
            AES-256-GCM + SHA-256
          </span>
        </div>

        {/* Export Buttons */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport("plain")}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--blk-accent-fill)] px-4 text-[13px] font-medium text-[color:var(--blk-accent-fill-ink)] shadow-sm transition-all hover:brightness-105 disabled:opacity-60 sm:min-h-[38px]"
          >
            {exporting === "plain" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Export JSON Backup
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport("encrypted")}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] px-4 text-[13px] font-medium text-[color:var(--bjork-text)] transition-colors hover:bg-[var(--bjork-surface-hover)] disabled:opacity-60 sm:min-h-[38px]"
          >
            {exporting === "encrypted" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            Export Encrypted (.enc.json)
          </button>
        </div>

        {/* Restore Section */}
        <div className="border-t border-[color:var(--bjork-border)] pt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-[color:var(--bjork-text)]">
              Restore from Snapshot
            </span>
            <div className="inline-flex rounded-lg border border-[color:var(--bjork-border)] bg-[var(--bjork-field-inset)] p-0.5">
              {(["merge", "replace"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setRestoreMode(m);
                    if (parsedSnapshot) {
                      void runPreview(parsedSnapshot, m, includeAuditLogs);
                    }
                  }}
                  className={`min-h-[32px] cursor-pointer rounded-md px-3 text-xs font-medium capitalize transition-colors ${
                    restoreMode === m
                      ? "bg-[var(--bjork-surface)] text-[color:var(--bjork-text)] shadow-sm"
                      : "text-[color:var(--bjork-text-muted)] hover:text-[color:var(--bjork-text)]"
                  }`}
                >
                  {m === "merge" ? "Merge (Safe)" : "Replace"}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[color:var(--bjork-text-muted)]">
            <input
              type="checkbox"
              checked={includeAuditLogs}
              onChange={(e) => {
                const checked = e.target.checked;
                setIncludeAuditLogs(checked);
                if (parsedSnapshot) {
                  void runPreview(parsedSnapshot, restoreMode, checked);
                }
              }}
              className="h-4 w-4 rounded border-[color:var(--bjork-border)]"
            />
            Also merge audit log history from backup
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            id={`backup-file-${projectId}`}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={previewing || restoring}
            className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[color:var(--bjork-border-strong)] bg-[var(--bjork-panel)] px-4 py-3 text-[13px] font-medium text-[color:var(--bjork-text-medium)] transition-colors hover:border-[color:var(--bjork-accent)] hover:text-[color:var(--bjork-text)]"
          >
            {previewing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span className="truncate">
              {selectedFileName ? selectedFileName : "Choose backup .json or .enc.json file"}
            </span>
          </button>

          {localError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-500"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{localError}</span>
            </div>
          )}

          {preview && (
            <div className="space-y-2.5 rounded-xl border border-[color:var(--bjork-border)] bg-[var(--bjork-field-inset)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[color:var(--bjork-text)]">
                  Dry-Run Diff Preview ({preview.totalChanges} change{preview.totalChanges === 1 ? "" : "s"})
                </p>
                <span className="font-mono text-[11px] uppercase text-[color:var(--bjork-text-muted)]">
                  Project: {preview.projectAction}
                </span>
              </div>

              {preview.warnings.map((warning) => (
                <p
                  key={warning}
                  className="flex items-start gap-1.5 rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-[11.5px] text-amber-500"
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{warning}</span>
                </p>
              ))}

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {totalRow("Policies", preview.policies)}
                {totalRow("Templates", preview.templates)}
                {totalRow("Presets", preview.presets)}
                {includeAuditLogs && totalRow("Audit logs", preview.auditLogs)}
              </div>

              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setPreview(null);
                    setParsedSnapshot(null);
                    setSelectedFileName(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-[color:var(--bjork-border)] px-3.5 text-xs font-medium text-[color:var(--bjork-text-muted)] hover:bg-[var(--bjork-surface-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyRestore}
                  disabled={restoring}
                  className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-60"
                >
                  {restoring ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="h-3.5 w-3.5" />
                  )}
                  Apply Restore ({preview.mode})
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
