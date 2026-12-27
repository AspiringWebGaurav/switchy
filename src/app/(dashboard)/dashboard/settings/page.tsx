"use client";

import { motion } from "framer-motion";
import { Settings, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SettingsContent } from "@/components/dashboard/settings-content";

export default function SettingsPage() {
  return (
    <main className="flex min-h-[100dvh] flex-1 flex-col bg-[var(--bjork-bg)] text-[color:var(--bjork-text)]">
      {/* Header */}
      <div className="shrink-0 border-b border-[color:var(--bjork-border)] bg-[var(--bjork-surface-muted)] backdrop-blur-md">
        <div className="px-4 py-3.5 sm:px-6 lg:px-8 sm:py-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/dashboard"
              aria-label="Back to dashboard"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] text-[color:var(--bjork-text-muted)] transition-colors hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)] sm:h-10 sm:w-10"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[color:var(--bjork-accent-muted)] bg-[var(--bjork-accent-soft)]">
                <Settings className="h-5 w-5 text-[color:var(--blk-accent-ink)]" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-semibold text-[color:var(--bjork-text)]">My Settings</h1>
                <p className="truncate text-sm text-[color:var(--bjork-text-muted)]">Control where your banners appear</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto overflow-x-clip">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto w-full max-w-[1120px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8"
        >
          <SettingsContent type="user" />
        </motion.div>
      </div>
    </main>
  );
}
