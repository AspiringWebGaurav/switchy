"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  Globe,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  Wrench,
  Settings,
  Sun,
  AlertTriangle,
  TrendingDown,
  Ban,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { DOCS_MODES } from "@/features/docs/data/docs-data";
import type { ModeValue } from "@/types/policy";
import { cn } from "@/lib/utils";
import { CodeBlock } from "@/features/docs/components/docs-primitives";

const PLAYGROUND_IDS: ModeValue[] = [
  "live",
  "maintenance",
  "custom",
  "coming-soon",
  "incident",
  "degraded",
  "outage",
  "beta",
  "vacation",
  "offline",
];

/** Exact default copy & icon palette from src/lib/scripts/glassLayout.ts */
const GLASS_MODE_SPEC: Record<
  string,
  {
    bg: string;
    stroke: string;
    title: string;
    subtitle: string;
    description: string;
    activePulse?: boolean;
    showProgress?: boolean;
  }
> = {
  maintenance: {
    bg: "#fef3c7",
    stroke: "#d97706",
    title: "Scheduled Maintenance",
    subtitle: "We're currently performing maintenance.",
    description:
      "Our team is working to improve your experience. We'll be back shortly with enhanced performance and new features.",
    activePulse: true,
    showProgress: true,
  },
  custom: {
    bg: "#eef2ff",
    stroke: "#6366f1",
    title: "Service Unavailable",
    subtitle: "This site is currently unavailable.",
    description:
      "We're working to restore access as quickly as possible. Thank you for your patience.",
  },
  "coming-soon": {
    bg: "#f0fdfa",
    stroke: "#0d9488",
    title: "Coming Soon",
    subtitle: "Something new is on the horizon.",
    description:
      "We're building something amazing. Subscribe to be notified when we launch.",
  },
  incident: {
    bg: "#fef2f2",
    stroke: "#dc2626",
    title: "Incident Detected",
    subtitle: "We're experiencing an incident.",
    description:
      "Our engineering team has been alerted and is actively investigating. We apologize for any inconvenience.",
    activePulse: true,
    showProgress: true,
  },
  degraded: {
    bg: "#fefce8",
    stroke: "#ca8a04",
    title: "Degraded Performance",
    subtitle: "Some services may be affected.",
    description:
      "We're aware of performance issues and are working to resolve them. Core functionality remains available.",
    showProgress: true,
  },
  outage: {
    bg: "#fee2e2",
    stroke: "#991b1b",
    title: "Service Outage",
    subtitle: "We're currently experiencing an outage.",
    description:
      "Our team is working around the clock to restore service. We'll provide updates as they become available.",
    showProgress: true,
  },
  beta: {
    bg: "#f7fee7",
    stroke: "#4d7c0f",
    title: "Beta Access",
    subtitle: "Early access preview.",
    description:
      "You're viewing our beta version. Features may change and some bugs are expected.",
  },
  vacation: {
    bg: "#ecfeff",
    stroke: "#0891b2",
    title: "On Vacation",
    subtitle: "Taking a well-deserved break.",
    description:
      "We're currently away but will return soon with fresh energy and ideas.",
  },
  offline: {
    bg: "#fafafa",
    stroke: "#71717a",
    title: "Offline",
    subtitle: "This site is offline.",
    description:
      "Service is currently unavailable. Please try again later.",
  },
};

function ModeGlassIcon({ modeId, color }: { modeId: ModeValue; color: string }) {
  const props = { className: "h-6 w-6", strokeWidth: 1.6, style: { color } };
  switch (modeId) {
    case "maintenance":
      return <Wrench {...props} />;
    case "custom":
      return <Settings {...props} />;
    case "coming-soon":
      return <Clock {...props} />;
    case "incident":
      return <AlertTriangle {...props} />;
    case "degraded":
      return <TrendingDown {...props} />;
    case "outage":
      return <Ban {...props} />;
    case "beta":
      return <Sparkles {...props} />;
    case "vacation":
      return <Sun {...props} />;
    case "offline":
      return <WifiOff {...props} />;
    default:
      return <Settings {...props} />;
  }
}

export function ModeApiPlayground() {
  const [selectedId, setSelectedId] = React.useState<ModeValue>("maintenance");
  const [isLocalhost, setIsLocalhost] = React.useState(false);
  const [hideOnDev, setHideOnDev] = React.useState(false);

  const modes = React.useMemo(
    () => DOCS_MODES.filter((m) => PLAYGROUND_IDS.includes(m.id)),
    []
  );
  const mode = modes.find((m) => m.id === selectedId) ?? modes[0];
  const glass = GLASS_MODE_SPEC[mode.id] ?? GLASS_MODE_SPEC.custom;
  const overlaySuppressed = isLocalhost && hideOnDev;
  const showOverlay = mode.id !== "live" && !overlaySuppressed;

  const payload = React.useMemo(() => {
    return JSON.stringify(
      {
        status: "ok",
        data: {
          mode: mode.id,
          message: mode.id === "live" ? null : glass.subtitle,
          buttonText: mode.sampleButton,
          redirect: mode.sampleRedirect,
          timestamp: 1735275600000,
          visibility: {
            devOverlayEnabled: !hideOnDev,
            devBlocklist: hideOnDev ? ["localhost"] : [],
            domainAllowlist: [],
            domainBlocklist: [],
          },
        },
      },
      null,
      2
    );
  }, [mode, glass.subtitle, hideOnDev]);

  return (
    <div className="space-y-4">
      <div className="flex flex-nowrap overflow-x-auto sm:flex-wrap sm:overflow-visible gap-2 pb-1 [-webkit-overflow-scrolling:touch]">
        {modes.map((m) => {
          const active = m.id === mode.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={cn(
                "inline-flex shrink-0 min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-full border px-3.5 sm:px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap",
                active
                  ? "border-slate-900 bg-slate-900 text-white dark:border-[#b8d0e8] dark:bg-[#b8d0e8] dark:text-[#0c0f16]"
                  : "border-slate-900/12 dark:border-white/12 bg-white dark:bg-[#161820] text-slate-700 dark:text-[#c9cad1] hover:bg-slate-900/5 dark:hover:bg-white/8"
              )}
            >
              <span className={cn("h-2 w-2 rounded-full", m.dotClass)} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600 dark:text-[#a3a3ab]">
        <label className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isLocalhost}
            onChange={(e) => setIsLocalhost(e.target.checked)}
            className="h-4 w-4 accent-slate-900 dark:accent-[#b8d0e8]"
          />
          <span>Simulate visiting on <code>localhost:3000</code></span>
        </label>
        <label className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={hideOnDev}
            onChange={(e) => setHideOnDev(e.target.checked)}
            className="h-4 w-4 accent-slate-900 dark:accent-[#b8d0e8]"
          />
          <span>Hide overlay on dev sites</span>
        </label>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Authentic Switchy glassLayout.ts preview */}
        <div className="overflow-hidden rounded-xl border border-slate-900/12 dark:border-white/12 bg-white dark:bg-[#161820] flex flex-col">
          <div className="flex items-center gap-2 border-b border-slate-900/10 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-white/20" />
            </div>
            <div className="ml-2 flex min-w-0 flex-1 items-center gap-1.5 rounded-md border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#111216] px-2.5 py-1 text-[11px] font-mono text-slate-500 dark:text-[#8e9099]">
              <Globe className="h-3 w-3 shrink-0" />
              <span className="truncate">
                {isLocalhost ? "http://localhost:3000" : "https://your-app.com"}
              </span>
            </div>
          </div>

          <div className="relative min-h-[370px] flex-1 overflow-hidden flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#101421] dark:to-[#0c0f18]">
            {/* Underlying app mockup */}
            <div className="w-full p-5 space-y-3" aria-hidden={showOverlay}>
              <div className="flex items-center justify-between">
                <div className="h-4 w-24 rounded bg-slate-300 dark:bg-white/20" />
                <div className="h-7 w-16 rounded-md bg-slate-900/80 dark:bg-[#b8d0e8]/80" />
              </div>
              <div className="h-28 rounded-xl border border-slate-900/8 dark:border-white/10 bg-white/85 dark:bg-white/5 p-3">
                <div className="h-3 w-1/3 rounded bg-slate-300 dark:bg-white/20" />
                <div className="mt-2.5 h-2.5 w-4/5 rounded bg-slate-200 dark:bg-white/10" />
                <div className="mt-1.5 h-2.5 w-2/3 rounded bg-slate-200 dark:bg-white/10" />
              </div>
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>
                  {overlaySuppressed
                    ? "Overlay suppressed on localhost (devOverlayEnabled: false)"
                    : "Your app is rendering normally"}
                </span>
              </div>
            </div>

            {/* Real Switchy glassLayout.ts full-bleed overlay */}
            <AnimatePresence mode="wait">
              {showOverlay ? (
                <motion.div
                  key={mode.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="absolute inset-0 flex flex-col items-center justify-center px-5 py-7 text-center select-none"
                  style={{
                    background: "rgba(10, 20, 40, 0.72)",
                    backdropFilter: "blur(24px)",
                    WebkitBackdropFilter: "blur(24px)",
                  }}
                >
                  {/* Signature Switchy ambient radial glows */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(ellipse 80% 60% at 15% 20%, rgba(99,102,241,0.22) 0%, transparent 70%), radial-gradient(ellipse 70% 50% at 85% 80%, rgba(59,130,246,0.18) 0%, transparent 70%)",
                    }}
                  />

                  <div className="relative z-10 flex w-full max-w-[300px] flex-col items-center">
                    {/* Circular ringed icon */}
                    <div
                      className="mb-4 flex h-[60px] w-[60px] items-center justify-center rounded-full p-[3px]"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.05) 100%)",
                        boxShadow:
                          "0 8px 28px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.12)",
                      }}
                    >
                      <div
                        className="flex h-full w-full items-center justify-center rounded-full"
                        style={{ background: glass.bg }}
                      >
                        <ModeGlassIcon modeId={mode.id} color={glass.stroke} />
                      </div>
                    </div>

                    {/* Status badge */}
                    <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-white/75">
                      <span
                        className={cn("h-1.5 w-1.5 rounded-full", glass.activePulse && "animate-pulse")}
                        style={{ background: glass.stroke }}
                      />
                      <span>{mode.id.replace(/-/g, " ")}</span>
                    </div>

                    {/* Title / Subtitle / Description */}
                    <h4 className="text-lg font-bold tracking-tight text-white/95 leading-snug">
                      {glass.title}
                    </h4>
                    <p className="mt-1 text-xs font-medium text-white/65 leading-relaxed">
                      {glass.subtitle}
                    </p>
                    <p className="mt-1.5 text-[11px] text-white/45 leading-relaxed">
                      {glass.description}
                    </p>

                    {/* CTA button or shimmering progress bar */}
                    {mode.sampleButton && mode.sampleRedirect ? (
                      <span
                        className="mt-4 inline-flex items-center rounded-[10px] px-5 py-2 text-xs font-semibold text-white"
                        style={{
                          background: glass.stroke,
                          boxShadow:
                            "0 4px 14px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.2)",
                        }}
                      >
                        {mode.sampleButton}
                      </span>
                    ) : glass.showProgress ? (
                      <div className="mt-4 w-full max-w-[180px] space-y-2">
                        <div className="h-1 w-full overflow-hidden rounded bg-white/10">
                          <div
                            className="h-full w-full rounded"
                            style={{
                              background: `linear-gradient(90deg, transparent, ${glass.stroke}, transparent)`,
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-center gap-1 text-[10px] text-white/45">
                          <Clock className="h-3 w-3" />
                          <span>Working on it...</span>
                        </div>
                      </div>
                    ) : null}

                    {/* Trust strip */}
                    <div className="mt-5 flex w-full justify-center gap-5 border-t border-white/10 pt-3.5 text-[10px] text-white/45">
                      <span className="inline-flex flex-col items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-white/55" />
                        Secure
                      </span>
                      <span className="inline-flex flex-col items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-white/55" />
                        Quick
                      </span>
                      <span className="inline-flex flex-col items-center gap-1">
                        <KeyRound className="h-3.5 w-3.5 text-white/55" />
                        Protected
                      </span>
                    </div>
                  </div>

                  {/* Branding footer */}
                  <div className="relative z-10 mt-5 flex items-center gap-1.5 text-[10px] text-white/40">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
                    <span>
                      Powered &amp; Protected by <strong className="text-white/65">Switchy</strong>
                    </span>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* Exact JSON response */}
        <CodeBlock
          code={payload}
          filename={`GET /api/v1/decide (${mode.id})`}
          language="json"
          className="h-full flex flex-col"
        />
      </div>
    </div>
  );
}
