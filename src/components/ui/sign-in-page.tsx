"use client";

import * as React from "react";
import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import gsap from "gsap";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Moon,
  ShieldCheck,
  Sliders,
  Sun,
  Zap,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useSwitchyTheme } from "@/hooks/use-switchy-theme";

export interface SignInPageProps {
  onGoogleSignIn: () => Promise<void> | void;
  busy?: boolean;
  configured?: boolean;
  error?: string | null;
  backHref?: string;
  secondaryHref?: string;
}

const FOOTER_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Docs" },
  { href: "/privacy", label: "Privacy" },
];

const SUPPORTED_PERKS = [
  { icon: Sliders, label: "Instant Live, Maintenance & Offline modes" },
  { icon: Zap, label: "Edge-cached decisions with zero redeploys" },
  { icon: Activity, label: "Opt-in audit logs & live event streaming" },
];

const WORDMARK_LETTERS = ["S", "W", "I", "T", "C", "H", "Y"];

function GoogleIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function SignInPage({
  onGoogleSignIn,
  busy = false,
  configured = true,
  error = null,
  backHref = "/",
  secondaryHref = "/docs",
}: SignInPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const { theme, toggleTheme } = useSwitchyTheme();

  const mouseX = useMotionValue(320);
  const mouseY = useMotionValue(260);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const previewCardRef = React.useRef<HTMLDivElement>(null);
  const taglineRef = React.useRef<HTMLParagraphElement>(null);
  const wordmarkRef = React.useRef<HTMLDivElement>(null);
  const formBlockRef = React.useRef<HTMLDivElement>(null);
  const topBarRef = React.useRef<HTMLDivElement>(null);

  const spotlight = useMotionTemplate`radial-gradient(460px circle at ${mouseX}px ${mouseY}px, rgba(184, 208, 232, 0.2), transparent 72%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  React.useEffect(() => {
    if (prefersReducedMotion || !rootRef.current) return;
    const isDesktop = () => window.matchMedia("(min-width: 768px)").matches;
    if (!isDesktop()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      if (topBarRef.current) {
        tl.fromTo(
          topBarRef.current,
          { y: -12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          0
        );
      }
      if (previewCardRef.current) {
        tl.fromTo(
          previewCardRef.current,
          { y: 24, scale: 0.96, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.95 },
          0.08
        );
      }
      if (taglineRef.current) {
        tl.fromTo(
          taglineRef.current,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          0.22
        );
      }
      const wmLetters = wordmarkRef.current?.querySelectorAll("[data-wm-letter]");
      if (wmLetters && wmLetters.length) {
        tl.fromTo(
          wmLetters,
          { yPercent: 95, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.0, stagger: 0.045, clearProps: "opacity" },
          0.16
        );
      }

      const rpItems = formBlockRef.current?.querySelectorAll("[data-rp-item]");
      if (rpItems && rpItems.length) {
        tl.fromTo(
          rpItems,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72, stagger: 0.065, clearProps: "opacity" },
          0.12
        );
      }
      const rpDivider = formBlockRef.current?.querySelectorAll("[data-rp-line]");
      if (rpDivider && rpDivider.length) {
        tl.fromTo(
          rpDivider,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.65, ease: "expo.out" },
          0.32
        );
      }
      const perkRows = formBlockRef.current?.querySelectorAll("[data-perk-row]");
      if (perkRows && perkRows.length) {
        tl.fromTo(
          perkRows,
          { x: -12, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.6, stagger: 0.07, clearProps: "opacity" },
          0.38
        );
      }

      const panelEl = previewCardRef.current?.closest("section");
      const cardX = previewCardRef.current
        ? gsap.quickTo(previewCardRef.current, "x", { duration: 0.9, ease: "power3.out" })
        : null;
      const cardRy = previewCardRef.current
        ? gsap.quickTo(previewCardRef.current, "rotationY", { duration: 0.9, ease: "power3.out" })
        : null;

      const onPointer = (e: PointerEvent) => {
        if (!panelEl) return;
        const rect = panelEl.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        cardX?.(nx * 10);
        cardRy?.(nx * 4);
      };
      const onPointerLeave = () => {
        cardX?.(0);
        cardRy?.(0);
      };

      panelEl?.addEventListener("pointermove", onPointer, { passive: true });
      panelEl?.addEventListener("pointerleave", onPointerLeave);

      return () => {
        panelEl?.removeEventListener("pointermove", onPointer);
        panelEl?.removeEventListener("pointerleave", onPointerLeave);
      };
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const isLight = theme === "light";

  return (
    <div
      ref={rootRef}
      data-theme={theme}
      className={`h-svh supports-[height:100dvh]:h-dvh w-full flex flex-col overflow-hidden md:grid md:grid-cols-2 transition-colors duration-300 ${
        isLight ? "bg-[#f4f6f9] text-[#0f172a]" : "bg-[#111216] text-[#f5f5f6]"
      }`}
    >
      {/* Mobile / Small-screen Compact Mosaic Header */}
      <header className="md:hidden relative overflow-hidden bg-[#0c0f16] text-[#f5f5f6] px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 shrink-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 18% 0%, rgba(184,208,232,0.28), transparent 62%), radial-gradient(circle at 88% 100%, rgba(140,180,224,0.18), transparent 55%)",
          }}
        />
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href={backHref}
            aria-label="Back to home"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/18 border border-white/14 backdrop-blur-sm inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d0e8]"
          >
            <ArrowLeft className="w-4 h-4 text-[#f5f5f6]" />
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/18 border border-white/14 backdrop-blur-sm inline-flex items-center justify-center text-[#f5f5f6] transition-colors cursor-pointer"
          >
            {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>

        <div
          aria-hidden="true"
          className="relative z-10 mt-2 flex items-end justify-center select-none overflow-hidden"
        >
          <div className="flex items-end justify-center font-semibold tracking-[-0.03em] leading-[0.86] text-[clamp(36px,11vw,58px)] whitespace-nowrap">
            {WORDMARK_LETTERS.map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                style={{
                  display: "inline-block",
                  padding: "0.02em 0.015em 0.05em",
                  background:
                    "linear-gradient(180deg, #e2eefc, rgba(184, 208, 232, 0.35) 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* Desktop & Tablet Left Panel — Atmospheric Mosaic Ice Visual */}
      <section
        onPointerMove={handlePointerMove}
        className="hidden md:flex relative flex-col justify-between px-7 lg:px-12 xl:px-16 pt-6 lg:pt-8 pb-4 lg:pb-6 overflow-hidden bg-[#0c0f16] text-[#f5f5f6] min-w-0 min-h-0"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 18% 14%, rgba(184,208,232,0.22), transparent 50%), radial-gradient(circle at 82% 86%, rgba(125,169,218,0.16), transparent 52%)",
          }}
        />

        <div
          ref={gridRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 opacity-[0.12] will-change-transform"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(214,228,255,0.42) 1px, transparent 1px), linear-gradient(to bottom, rgba(214,228,255,0.42) 1px, transparent 1px)",
            backgroundSize: "42px 42px",
            maskImage:
              "radial-gradient(ellipse 80% 70% at 50% 42%, black 32%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 80% 70% at 50% 42%, black 32%, transparent 100%)",
          }}
        />

        {!prefersReducedMotion ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: spotlight }}
          />
        ) : null}

        <div ref={topBarRef} className="relative z-10 flex items-center justify-between">
          <Link
            href={backHref}
            aria-label="Back to home"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/18 border border-white/14 backdrop-blur-sm inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d0e8]"
          >
            <ArrowLeft className="w-4 h-4 text-[#f5f5f6]" />
          </Link>
        </div>

        {/* Centerpiece — Live Mode Switch Preview Card */}
        <div
          className="relative z-10 my-auto py-3 lg:py-6 max-w-md w-full mx-auto min-w-0"
          style={{ perspective: "900px" }}
        >
          <div
            ref={previewCardRef}
            className="rounded-3xl border border-white/12 bg-white/[0.045] backdrop-blur-md p-4 lg:p-6 space-y-3.5 lg:space-y-5 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.72)] will-change-transform"
          >
            <div className="flex items-center justify-between text-[11.5px] lg:text-[12px] text-[#f5f5f6]/65">
              <span>Target App Mode</span>
              <span className="inline-flex items-center gap-1.5 text-[#b8d0e8] font-medium">
                <span className="relative flex h-2 w-2">
                  {!prefersReducedMotion ? (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#b8d0e8] opacity-60" />
                  ) : null}
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#b8d0e8]" />
                </span>
                Synced
              </span>
            </div>

            <div className="rounded-xl bg-black/35 border border-white/10 px-3.5 lg:px-4 py-2.5 lg:py-3 text-[11.5px] lg:text-[12.5px] text-[#f5f5f6]/70 truncate font-mono">
              https://switchy.app/api/v1/decide?project=prod
            </div>

            <div className="relative h-px bg-white/10 overflow-hidden">
              {!prefersReducedMotion ? (
                <motion.div
                  className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#b8d0e8] to-transparent"
                  animate={{ x: ["-100%", "260%"] }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                    repeatDelay: 0.6,
                  }}
                />
              ) : (
                <div className="absolute inset-0 bg-[#b8d0e8]/40" />
              )}
            </div>

            <div className="flex items-center justify-between gap-2.5 lg:gap-3 rounded-xl bg-[#b8d0e8]/12 border border-[#b8d0e8]/30 px-3.5 lg:px-4 py-2.5 lg:py-3.5">
              <div className="flex items-center gap-2.5 lg:gap-3 min-w-0">
                <span className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg bg-[#b8d0e8] text-[#0c0f16] inline-flex items-center justify-center shrink-0">
                  <Sliders className="w-3.5 h-3.5 lg:w-4 lg:h-4" strokeWidth={2.4} />
                </span>
                <span className="font-mono text-[13px] lg:text-[14.5px] font-medium text-[#f5f5f6] truncate">
                  mode: &quot;maintenance&quot;
                </span>
              </div>
              <span className="text-[11px] lg:text-[11.5px] font-medium text-[#b8d0e8] shrink-0">
                Instant
              </span>
            </div>
          </div>

          <p
            ref={taglineRef}
            className="mt-4 lg:mt-6 text-[12.5px] lg:text-[13.5px] text-[#f5f5f6]/65 leading-relaxed text-center max-w-sm mx-auto will-change-transform"
          >
            Flip production sites between live, maintenance, offline, and incident modes in real time with zero deployments.
          </p>
        </div>

        {/* Giant Gradient Wordmark */}
        <div
          aria-hidden="true"
          className="relative z-10 w-full flex items-end justify-center select-none overflow-hidden pt-1 shrink-0"
        >
          <div
            ref={wordmarkRef}
            className="flex items-end justify-center font-semibold tracking-[-0.03em] leading-[0.86] text-[clamp(44px,min(7.5vw,13svh),148px)] whitespace-nowrap will-change-transform"
          >
            {WORDMARK_LETTERS.map((ch, idx) => (
              <motion.span
                key={`${ch}-${idx}`}
                data-wm-letter
                whileHover={prefersReducedMotion ? undefined : { y: "-6%" }}
                transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
                style={{
                  display: "inline-block",
                  padding: "0.02em 0.015em 0.06em",
                  background:
                    "linear-gradient(180deg, #e2eefc, rgba(184, 208, 232, 0.28) 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                {ch}
              </motion.span>
            ))}
          </div>
        </div>
      </section>

      {/* Right Panel — Unified Google Sign-In */}
      <section
        className={`relative flex-1 flex flex-col justify-between md:border-l px-5 sm:px-10 md:px-8 lg:px-12 pt-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:py-6 lg:py-8 min-w-0 min-h-0 overflow-hidden md:overflow-y-auto transition-colors ${
          isLight
            ? "bg-white md:border-slate-200 text-slate-900"
            : "bg-[#15171e] md:border-white/10 text-[#f5f5f6]"
        }`}
      >
        <div className="hidden md:flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
            className={`w-9 h-9 rounded-full inline-flex items-center justify-center border transition-colors cursor-pointer ${
              isLight
                ? "border-slate-200 text-slate-700 hover:bg-slate-100"
                : "border-white/12 text-[#f5f5f6] hover:bg-white/8"
            }`}
          >
            {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>

        <div
          ref={formBlockRef}
          className="w-full max-w-[400px] mx-auto my-auto py-1.5 md:py-2 space-y-3.5 md:space-y-5 will-change-transform"
        >
          <div data-rp-item className="space-y-1.5 text-center md:text-left">
            <h1 className="text-[26px] sm:text-3xl lg:text-[32px] font-semibold tracking-tight leading-tight">
              Welcome to Switchy
            </h1>
            <p
              className={`text-[13.5px] sm:text-[14px] leading-relaxed ${
                isLight ? "text-slate-600" : "text-[#a3a3ab]"
              }`}
            >
              Sign in with Google to manage your projects, keys, and live modes.
            </p>
          </div>

          {!configured ? (
            <div
              data-rp-item
              className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-600 dark:text-amber-300 text-left leading-relaxed"
            >
              Firebase client credentials are not configured in{" "}
              <code className="font-mono">.env.local</code> yet. Copy{" "}
              <code className="font-mono">.env.example</code> to{" "}
              <code className="font-mono">.env.local</code> to enable Google Sign-In.
            </div>
          ) : null}

          {error ? (
            <div
              data-rp-item
              className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-500 text-left leading-relaxed"
            >
              {error}
            </div>
          ) : null}

          <div data-rp-item>
            <motion.button
              type="button"
              onClick={onGoogleSignIn}
              disabled={busy || !configured}
              whileHover={busy || !configured || prefersReducedMotion ? undefined : { y: -1.5 }}
              whileTap={busy || !configured || prefersReducedMotion ? undefined : { scale: 0.985 }}
              transition={{ type: "spring", stiffness: 400, damping: 26 }}
              className={`group relative overflow-hidden w-full h-11 sm:h-[46px] rounded-full border font-medium text-[14px] inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d0e8] ${
                isLight
                  ? "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900"
                  : "border-white/14 bg-white/[0.06] hover:bg-white/[0.1] text-[#f5f5f6]"
              }`}
            >
              {!prefersReducedMotion ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 translate-x-[-100%] group-hover:translate-x-[340%] transition-transform duration-700 ease-out"
                />
              ) : null}
              {busy ? (
                <Loader2 className="relative z-10 w-[18px] h-[18px] animate-spin" />
              ) : (
                <GoogleIcon className="relative z-10 w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105" />
              )}
              <span className="relative z-10">
                {busy ? "Signing in..." : "Continue with Google"}
              </span>
            </motion.button>
          </div>

          <div data-rp-item className="relative flex items-center gap-3 py-0.5">
            <div
              data-rp-line
              className={`flex-1 h-px origin-right ${isLight ? "bg-slate-200" : "bg-white/10"}`}
            />
            <span
              className={`text-[11px] font-medium tracking-[0.08em] ${
                isLight ? "text-slate-400" : "text-[#7d7d85]"
              }`}
            >
              OR
            </span>
            <div
              data-rp-line
              className={`flex-1 h-px origin-left ${isLight ? "bg-slate-200" : "bg-white/10"}`}
            />
          </div>

          <div data-rp-item>
            <Link
              href={secondaryHref}
              className={`group w-full h-11 sm:h-[46px] rounded-full border font-medium text-[14px] inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d0e8] ${
                isLight
                  ? "border-slate-200 bg-white hover:bg-slate-50 text-slate-900"
                  : "border-white/14 bg-white/[0.03] hover:bg-white/[0.08] text-[#f5f5f6]"
              }`}
            >
              <span>Read integration docs</span>
              <ArrowRight className="w-4 h-4 opacity-70 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <div
            data-rp-item
            className={`rounded-2xl border p-2.5 md:p-3.5 space-y-0.5 md:space-y-1 ${
              isLight
                ? "border-slate-200 bg-slate-50/70"
                : "border-white/10 bg-white/[0.03]"
            }`}
          >
            {SUPPORTED_PERKS.map((perk) => {
              const Icon = perk.icon;
              return (
                <div
                  key={perk.label}
                  data-perk-row
                  className={`group flex items-center gap-3 rounded-xl px-2 py-1.5 text-[13px] transition-colors ${
                    isLight
                      ? "text-slate-600 hover:text-slate-900"
                      : "text-[#c9cad1] hover:text-[#f5f5f6]"
                  }`}
                >
                  <span className="w-7 h-7 rounded-lg bg-[#0c0f16] border border-[#b8d0e8]/25 text-[#b8d0e8] inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span>{perk.label}</span>
                </div>
              );
            })}
          </div>

          <div
            data-rp-item
            className={`flex items-center justify-center md:justify-start gap-1.5 text-[12px] ${
              isLight ? "text-slate-500" : "text-[#a3a3ab]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#7aa7d6] shrink-0" />
            <span>Secured via Firebase Authentication</span>
          </div>
        </div>

        <footer
          className={`shrink-0 flex flex-wrap items-center justify-center md:justify-between gap-x-4 gap-y-1.5 pt-2.5 mt-1 md:pt-4 md:mt-2 border-t text-[12px] sm:text-[12.5px] ${
            isLight
              ? "border-slate-200 text-slate-500"
              : "border-white/10 text-[#a3a3ab]"
          }`}
        >
          <span className="hidden lg:inline font-mono text-[11px] opacity-80">
            {siteConfig.name} v{siteConfig.version}
          </span>
          <nav
            aria-label="Footer links"
            className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-5 gap-y-1.5"
          >
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-[32px] inline-flex items-center transition-colors whitespace-nowrap ${
                  isLight ? "hover:text-slate-900" : "hover:text-[#f5f5f6]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </footer>
      </section>
    </div>
  );
}
