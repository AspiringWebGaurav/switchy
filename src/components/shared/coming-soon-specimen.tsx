"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Rocket,
  Wrench,
} from "lucide-react";

type SpecimenModeKey = "coming-soon" | "maintenance" | "launching" | "incident";

interface SpecimenModeConfig {
  key: SpecimenModeKey;
  pillLabel: string;
  badgeText: string;
  title: string;
  subtitle: string;
  description: string;
  iconBg: string;
  stroke: string;
  glow: string;
  showProgress: boolean;
  pulse: boolean;
  Icon: typeof Clock;
}

const SPECIMEN_MODES: Record<SpecimenModeKey, SpecimenModeConfig> = {
  "coming-soon": {
    key: "coming-soon",
    pillLabel: "Coming Soon",
    badgeText: "coming soon",
    title: "Pricing Coming Soon",
    subtitle: "Something new is on the horizon.",
    description:
      "Everything is free while in preview. We'll publish simple plans when Switchy exits beta.",
    iconBg: "#f0fdfa",
    stroke: "#0d9488",
    glow: "rgba(13, 148, 136, 0.24)",
    showProgress: false,
    pulse: false,
    Icon: Clock,
  },
  maintenance: {
    key: "maintenance",
    pillLabel: "Maintenance",
    badgeText: "maintenance",
    title: "Scheduled Maintenance",
    subtitle: "We're currently performing maintenance.",
    description:
      "Our team is working to improve your experience. We'll be back shortly with enhanced performance and new features.",
    iconBg: "#fef3c7",
    stroke: "#d97706",
    glow: "rgba(217, 119, 6, 0.24)",
    showProgress: true,
    pulse: true,
    Icon: Wrench,
  },
  launching: {
    key: "launching",
    pillLabel: "Launching",
    badgeText: "launching",
    title: "Launching Soon",
    subtitle: "Something exciting is coming.",
    description:
      "We're putting the finishing touches on something special. Stay tuned for the big reveal.",
    iconBg: "#eef2ff",
    stroke: "#4f46e5",
    glow: "rgba(79, 70, 229, 0.26)",
    showProgress: false,
    pulse: false,
    Icon: Rocket,
  },
  incident: {
    key: "incident",
    pillLabel: "Incident",
    badgeText: "incident",
    title: "Incident Detected",
    subtitle: "We're experiencing an incident.",
    description:
      "Our engineering team has been alerted and is actively investigating. We apologize for any inconvenience.",
    iconBg: "#fef2f2",
    stroke: "#dc2626",
    glow: "rgba(220, 38, 38, 0.24)",
    showProgress: true,
    pulse: true,
    Icon: AlertTriangle,
  },
};

const MODE_ORDER: SpecimenModeKey[] = [
  "coming-soon",
  "maintenance",
  "launching",
  "incident",
];

interface ComingSoonSpecimenProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  description?: string;
  badge?: string;
  ctaHref?: string;
  ctaLabel?: string;
  className?: string;
  showModeSwitcher?: boolean;
}

/**
 * Interactive, responsive specimen of Switchy's real Glass layout
 * (`public/switchy_layouts/glass.js`).
 *
 * Uses a dark obsidian glass backing so white text and mode accent colors
 * maintain crisp contrast in both light and dark host themes. When active,
 * the overlay drives the container's natural height so the 88px icon, status
 * badge, trust triad, and branding footer never clip on any viewport.
 */
export function ComingSoonSpecimen({
  children,
  title,
  subtitle,
  description,
  badge,
  ctaHref = "/dashboard",
  ctaLabel = "Open Dashboard",
  className = "",
  showModeSwitcher = true,
}: ComingSoonSpecimenProps) {
  const [overlayActive, setOverlayActive] = useState(true);
  const [activeMode, setActiveMode] = useState<SpecimenModeKey>("coming-soon");
  const prefersReducedMotion = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const mode = SPECIMEN_MODES[activeMode];
  const resolvedTitle = activeMode === "coming-soon" && title ? title : mode.title;
  const resolvedSubtitle =
    activeMode === "coming-soon" && subtitle ? subtitle : mode.subtitle;
  const resolvedDescription =
    activeMode === "coming-soon" && description ? description : mode.description;
  const resolvedBadge =
    activeMode === "coming-soon" && badge ? badge : mode.badgeText;

  const spotlight = useMotionTemplate`radial-gradient(460px circle at ${pointerX}px ${pointerY}px, ${mode.glow}, transparent 68%)`;

  function handlePointerMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set(e.clientX - rect.left);
    pointerY.set(e.clientY - rect.top);
  }

  return (
    <div className={`relative w-full min-w-0 ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        {overlayActive ? (
          <motion.div
            key="switchy-overlay-shell"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            onMouseMove={handlePointerMove}
            className="group relative w-full overflow-hidden rounded-[24px] border border-white/12 sm:rounded-[28px]"
            style={{
              background:
                "linear-gradient(180deg, rgba(10, 15, 29, 0.96) 0%, rgba(8, 12, 24, 0.98) 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 32px 80px -24px rgba(2, 6, 23, 0.6)",
              fontFamily:
                "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            }}
          >
            {/* Softly blurred real pricing content underneath to show Switchy Glass depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 select-none overflow-hidden opacity-[0.14] blur-[18px] saturate-150"
            >
              <div className="p-4 sm:p-6">{children}</div>
            </div>

            {/* Real Switchy Glass ambient radial glows */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 80% 60% at 15% 20%, rgba(99, 102, 241, 0.2) 0%, transparent 70%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 70% 50% at 85% 80%, rgba(59, 130, 246, 0.16) 0%, transparent 70%)",
              }}
            />

            {/* Subtle Aceternity-grade pointer spotlight */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: spotlight }}
            />

            {/* Natural-flow content wrapper so nothing ever clips */}
            <div className="relative z-[1] flex min-h-[540px] w-full flex-col items-center justify-between px-4 py-6 sm:min-h-[580px] sm:px-8 sm:py-8">
              {/* Top live mode switcher bar */}
              {showModeSwitcher ? (
                <div className="mb-6 flex w-full max-w-full flex-col items-center gap-2 sm:mb-8">
                  <span className="text-[11px] font-medium tracking-wide text-white/45">
                    Live Switchy Glass specimen
                  </span>
                  <div
                    role="tablist"
                    aria-label="Preview Switchy mode"
                    className="grid w-full max-w-[340px] grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-white/[0.05] p-1 backdrop-blur-md sm:inline-flex sm:w-auto sm:max-w-full sm:flex-wrap sm:items-center sm:justify-center"
                  >
                    {MODE_ORDER.map((modeKey) => {
                      const item = SPECIMEN_MODES[modeKey];
                      const selected = activeMode === modeKey;
                      return (
                        <button
                          key={modeKey}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => setActiveMode(modeKey)}
                          className={`relative inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 sm:min-h-[36px] sm:px-3.5 ${
                            selected
                              ? "text-white"
                              : "text-white/55 hover:text-white/85"
                          }`}
                        >
                          {selected && (
                            <motion.span
                              layoutId="switchy-specimen-mode-pill"
                              transition={{
                                type: "spring",
                                stiffness: 380,
                                damping: 32,
                              }}
                              className="absolute inset-0 rounded-xl border border-white/15 bg-white/[0.12]"
                            />
                          )}
                          <span
                            className="relative z-[1] h-2 w-2 rounded-full"
                            style={{ background: item.stroke }}
                            aria-hidden="true"
                          />
                          <span className="relative z-[1]">{item.pillLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mb-4" />
              )}

              {/* Center Switchy Glass overlay body */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeMode}
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                  }
                  transition={{ duration: 0.2 }}
                  className="flex w-full max-w-[520px] flex-col items-center text-center"
                >
                  {/* 88px ringed icon matching Switchy glass.js */}
                  <motion.div
                    animate={
                      mode.showProgress && !prefersReducedMotion
                        ? { y: [0, -5, 0] }
                        : { y: 0 }
                    }
                    transition={
                      mode.showProgress && !prefersReducedMotion
                        ? {
                            duration: 3,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }
                        : undefined
                    }
                    className="relative mb-5 sm:mb-7"
                  >
                    <div
                      className="h-[72px] w-[72px] rounded-full p-[3px] sm:h-[88px] sm:w-[88px]"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.06) 100%)",
                        boxShadow: `0 10px 36px rgba(0,0,0,0.35), 0 0 40px ${mode.glow}, inset 0 1px 0 rgba(255,255,255,0.14)`,
                      }}
                    >
                      <div
                        className="flex h-full w-full items-center justify-center rounded-full"
                        style={{
                          background: mode.iconBg,
                          boxShadow: "inset 0 2px 4px rgba(255,255,255,0.2)",
                        }}
                      >
                        <mode.Icon
                          className="h-8 w-8 sm:h-9 sm:w-9"
                          style={{ color: mode.stroke }}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </motion.div>

                  {/* Status badge (exact glass.js style) */}
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.07] px-4 py-2 text-[11.5px] font-medium uppercase tracking-[0.06em] text-white/75 sm:text-[12px]">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        mode.pulse && !prefersReducedMotion ? "animate-pulse" : ""
                      }`}
                      style={{ background: mode.stroke }}
                      aria-hidden="true"
                    />
                    <span>{resolvedBadge.replace(/-/g, " ")}</span>
                  </div>

                  {/* Title */}
                  <h3 className="m-0 text-balance text-[24px] font-bold leading-[1.18] tracking-[-0.025em] text-white/95 sm:text-[34px]">
                    {resolvedTitle}
                  </h3>

                  {/* Subtitle */}
                  <p className="m-0 mt-3 mb-2 text-[15px] leading-[1.5] text-white/70 sm:text-[16px]">
                    {resolvedSubtitle}
                  </p>

                  {/* Description */}
                  <p className="m-0 max-w-[44ch] text-[13.5px] leading-[1.68] text-white/50 sm:text-[14px]">
                    {resolvedDescription}
                  </p>

                  {/* Progress shimmer bar for active work modes (matches real glass.js) */}
                  {mode.showProgress && (
                    <div className="mt-6 w-full max-w-[280px]">
                      <div className="h-[4px] w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          aria-hidden="true"
                          className="h-full w-1/2 rounded-full"
                          style={{
                            background: `linear-gradient(90deg, transparent, ${mode.stroke}, transparent)`,
                          }}
                          animate={
                            prefersReducedMotion
                              ? { x: "50%" }
                              : { x: ["-100%", "220%"] }
                          }
                          transition={
                            prefersReducedMotion
                              ? undefined
                              : {
                                  duration: 2,
                                  repeat: Infinity,
                                  ease: "linear",
                                }
                          }
                        />
                      </div>
                      <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[12px] text-white/45">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Working on it...</span>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-7 flex w-full flex-col items-stretch justify-center gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
                    <Link
                      href={ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] items-center justify-center rounded-[12px] px-7 py-3 text-[14px] font-semibold text-white no-underline transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      style={{
                        background: mode.stroke,
                        boxShadow:
                          "0 6px 18px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.22)",
                      }}
                    >
                      {ctaLabel}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setOverlayActive(false)}
                      className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-white/15 bg-white/[0.07] px-5 py-3 text-[13.5px] font-medium text-white/85 transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Peek pricing</span>
                    </button>
                  </div>

                  {/* Feature triad with Switchy top divider */}
                  <div className="mt-7 flex w-full max-w-[300px] justify-center gap-5 border-t border-white/10 pt-6 sm:gap-9">
                    {[
                      { label: "Secure", Icon: CheckCircle2 },
                      { label: "Quick", Icon: Clock },
                      { label: "Protected", Icon: KeyRound },
                    ].map(({ label, Icon }) => (
                      <div
                        key={label}
                        className="flex flex-col items-center gap-1.5 text-[11px] text-white/50"
                      >
                        <Icon
                          className="h-[18px] w-[18px] text-white/60"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Real Switchy Glass branding footer — always visible, never clipped */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-center text-[12px] tracking-[0.02em] text-white/45">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-400/90"
                  aria-hidden="true"
                />
                <span>
                  Powered &amp; Protected by{" "}
                  <Link
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-white/75 no-underline transition-colors hover:text-white"
                  >
                    Switchyy
                  </Link>
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="switchy-pricing-unlocked"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="w-full"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-current/12 bg-current/[0.03] px-4 py-3 text-sm">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: mode.stroke }}
                  aria-hidden="true"
                />
                <span className="opacity-80">
                  Viewing unlocked pricing plans behind the{" "}
                  <strong className="font-semibold opacity-100">
                    {mode.pillLabel}
                  </strong>{" "}
                  overlay.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOverlayActive(true)}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#7aa7d6]/40 bg-white px-4 text-[12.5px] font-semibold text-[#235488] shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa7d6] dark:border-[#b8d0e8]/30 dark:bg-[#14161c] dark:text-[#b8d0e8] dark:hover:bg-[#1c202a] sm:min-h-[40px] sm:w-auto"
              >
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show Glass overlay again</span>
              </button>
            </div>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
