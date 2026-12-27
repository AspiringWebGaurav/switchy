"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Code2,
  FolderPlus,
  Plus,
  Sliders,
} from "lucide-react";
import Link from "next/link";

interface EmptyProjectsOnboardingProps {
  onCreateProject: () => void;
}

const STEPS = [
  {
    title: "Create project",
    description: "Get your project key",
    icon: FolderPlus,
  },
  {
    title: "Add snippet",
    description: "Drop one script tag",
    icon: Code2,
  },
  {
    title: "Go live",
    description: "Switch modes anytime",
    icon: Sliders,
  },
] as const;

export function EmptyProjectsOnboarding({
  onCreateProject,
}: EmptyProjectsOnboardingProps) {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden bg-[var(--bjork-bg)] px-4 py-6 text-[color:var(--bjork-text)] sm:px-6 lg:px-10">
      {/* Subtle dot-matrix horizon matching Switchy landing & 404 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.34] dark:opacity-[0.2]"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in srgb, currentColor 16%, transparent) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage:
            "radial-gradient(ellipse 68% 58% at 50% 46%, #000 0%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 58% at 50% 46%, #000 0%, transparent 78%)",
        }}
      />

      <div className="relative z-10 flex w-full max-w-[720px] flex-col items-center text-center">
        {/* Focused Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="text-balance text-[30px] font-extrabold leading-[1.05] tracking-[-0.035em] text-[#0f172a] dark:text-[#f5f5f6] sm:text-[42px] lg:text-[48px]"
        >
          No projects yet
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          className="mt-2.5 max-w-[40ch] text-[14px] font-medium leading-relaxed text-[#475569] dark:text-[#a3a3ab] sm:text-[16px]"
        >
          Control live, maintenance, and custom overlays from one place.
        </motion.p>

        {/* Single Eye-Catching CTA */}
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          onClick={onCreateProject}
          className="mt-6 inline-flex min-h-[46px] w-full max-w-[240px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0f172a] px-7 text-[14.5px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(15,23,42,0.45)] transition-all hover:scale-[1.02] hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7d6] dark:bg-[#f4f4f5] dark:text-[#0b0b0d] dark:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65)] sm:mt-7 sm:min-h-[48px] sm:w-auto"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          Create Project
        </motion.button>

        {/* Open 3-Step Visual Flow (zero boxy cards — instant glance clarity) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex w-full flex-col items-start gap-3.5 border-y border-slate-900/10 py-5 dark:border-white/10 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:py-6"
        >
          {STEPS.map(({ title, description, icon: Icon }, idx) => (
            <Fragment key={title}>
              <div className="flex items-center gap-3 text-left sm:flex-1 sm:flex-col sm:items-center sm:gap-2 sm:text-center">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0f172a]/[0.06] text-[#0f172a] dark:bg-white/[0.08] dark:text-[#f5f5f6] sm:h-11 sm:w-11">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[14px] font-bold leading-tight tracking-[-0.01em] text-[#0f172a] dark:text-[#f5f5f6] sm:text-[14.5px]">
                    {title}
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-[#64748b] dark:text-[#a3a3ab]">
                    {description}
                  </p>
                </div>
              </div>
              {idx < STEPS.length - 1 && (
                <ArrowRight
                  aria-hidden="true"
                  className="hidden h-4 w-4 shrink-0 text-slate-400/70 dark:text-zinc-600 sm:block"
                />
              )}
            </Fragment>
          ))}
        </motion.div>

        {/* Quiet Docs Link (opens in new tab per AGENTS.md Rule #6) */}
        <Link
          href="/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex min-h-[36px] items-center gap-1.5 text-[12.5px] font-medium text-[#64748b] transition-colors hover:text-[#0f172a] dark:text-[#7d7d85] dark:hover:text-[#f5f5f6]"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Read the quickstart docs
        </Link>
      </div>
    </div>
  );
}
