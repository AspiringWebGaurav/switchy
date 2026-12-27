"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Home } from "lucide-react";
import { LogoMark } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

const QUICK_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Docs" },
];

const LEGAL_LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/license", label: "License" },
];

const emptySubscribe = () => () => {};

export default function NotFound() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const displayPath =
    mounted && pathname && pathname !== "/"
      ? pathname.length > 42
        ? `${pathname.slice(0, 42)}…`
        : pathname
      : "/missing-page";

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-x-clip bg-[#f4f6f9] text-[#0f172a] dark:bg-[#111216] dark:text-[#f5f5f6]">
      {/* Subtle masked dot-matrix horizon across the full webpage (zero card, zero border box) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.42] dark:opacity-[0.26]"
        style={{
          contain: "layout style paint",
          backgroundImage:
            "radial-gradient(color-mix(in srgb, currentColor 16%, transparent) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 72% 62% at 50% 48%, #000 0%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 72% 62% at 50% 48%, #000 0%, transparent 78%)",
        }}
      />

      {/* Giant architectural watermark in open background */}
      <div
        aria-hidden="true"
        style={{ contain: "layout style paint" }}
        className="pointer-events-none fixed -right-24 -top-16 z-0 select-none text-[#7aa7d6] opacity-[0.06] dark:text-[#b8d0e8] dark:opacity-[0.07] md:-right-16 md:top-1/2 md:-translate-y-1/2"
      >
        <LogoMark tone="light" className="h-[340px] w-[340px] sm:h-[460px] sm:w-[460px] lg:h-[620px] lg:w-[620px]" />
      </div>

      {/* Minimal open top bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-[15px] font-semibold tracking-tight text-[#0f172a] transition-opacity hover:opacity-80 dark:text-[#f5f5f6]"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f172a] text-white dark:bg-[#f4f4f5] dark:text-[#0b0b0d]">
            <LogoMark tone="light" className="h-4 w-4" />
          </span>
          <span>{siteConfig.name}</span>
        </Link>

        <nav
          aria-label="Primary links"
          className="hidden items-center gap-6 text-[13.5px] font-medium text-[#475569] dark:text-[#a3a3ab] sm:flex"
        >
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#0f172a] dark:hover:text-[#f5f5f6]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Main full-bleed open editorial layout — matches xurl StatusView */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-6 sm:px-8 lg:py-10">
        <motion.section
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full flex-col justify-center gap-5 sm:gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16"
        >
          {/* Left / Top — Monumental open display numeral */}
          <div className="flex shrink-0 select-none flex-col items-start">
            <div className="mb-1 inline-flex items-center gap-2 text-[12.5px] font-medium sm:mb-2 sm:text-[13.5px]">
              <span
                className="inline-block h-2 w-2 rounded-full bg-[#7aa7d6] dark:bg-[#b8d0e8]"
                aria-hidden="true"
              />
              <span className="text-[#475569] dark:text-[#a3a3ab]">
                Page not found
              </span>
            </div>

            <div
              aria-label="HTTP 404"
              className="pb-[0.04em] pr-[0.08em] font-semibold leading-[0.86] tracking-[-0.065em] text-[clamp(88px,26vw,136px)] sm:text-[clamp(124px,22vw,176px)] lg:text-[clamp(168px,18vw,248px)]"
              style={{
                background:
                  "linear-gradient(180deg, currentColor 0%, #7aa7d6 68%, color-mix(in srgb, #7aa7d6 30%, transparent) 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              404
            </div>
          </div>

          {/* Right / Bottom — Open editorial copy, path, actions & navigation */}
          <div className="w-full max-w-[500px] space-y-4 text-left sm:space-y-6 lg:pt-6">
            <div className="space-y-2 sm:space-y-3">
              <h1 className="text-[26px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0f172a] dark:text-[#f5f5f6] sm:text-[38px] lg:text-[44px]">
                We couldn&apos;t find that page
              </h1>
              <p className="max-w-[44ch] text-[14px] leading-relaxed text-[#475569] dark:text-[#a3a3ab] sm:text-[16px]">
                The address may have been mistyped, moved, or removed. Jump back to {siteConfig.name} or open your dashboard to keep switching modes live.
              </p>
            </div>

            {/* Inline hairline requested-path readout */}
            <div className="flex min-w-0 items-center gap-2 border-y border-slate-900/10 py-2.5 font-mono text-[12px] dark:border-white/10 sm:text-[13px]">
              <span className="shrink-0 text-[#64748b] dark:text-[#7d7d85]">
                switchyy.eu.cc
              </span>
              <span className="truncate font-medium text-[#0f172a] dark:text-[#f5f5f6]">
                {displayPath}
              </span>
            </div>

            {/* Full pill CTAs */}
            <div className="flex flex-col gap-2.5 pt-0.5 sm:flex-row sm:items-center sm:gap-3">
              <Link
                href="/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0f172a] px-6 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7d6] dark:bg-[#f4f4f5] dark:text-[#0b0b0d] sm:h-12 sm:px-7"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-slate-900/15 px-6 text-[14px] font-medium text-[#0f172a] transition-colors hover:bg-slate-900/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7d6] dark:border-white/15 dark:text-[#f5f5f6] dark:hover:bg-white/10 sm:h-12 sm:px-7"
              >
                <Home className="h-4 w-4 opacity-75" aria-hidden="true" />
                <span>Back Home</span>
              </Link>
            </div>

            {/* Quiet quick links directly on open canvas */}
            <nav
              aria-label="Quick navigation"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#475569] dark:text-[#a3a3ab]"
            >
              {QUICK_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[36px] items-center gap-1 transition-colors hover:text-[#0f172a] dark:hover:text-[#f5f5f6]"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 opacity-55 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </nav>
          </div>
        </motion.section>
      </main>

      {/* Open footer strip */}
      <footer className="relative z-10 mx-auto flex w-full max-w-6xl shrink-0 items-center justify-between gap-3 border-t border-slate-900/10 px-4 py-4 text-[11.5px] text-[#64748b] dark:border-white/10 dark:text-[#7d7d85] sm:px-8 sm:text-[12.5px]">
        <span className="font-mono tabular-nums">
          {siteConfig.name} v{siteConfig.version}
        </span>
        <nav
          aria-label="Legal links"
          className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1"
        >
          {LEGAL_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap transition-colors hover:text-[#0f172a] dark:hover:text-[#f5f5f6]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
