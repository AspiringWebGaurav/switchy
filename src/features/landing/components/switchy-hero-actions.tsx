"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Globe, Shield, Sparkles, Zap } from "lucide-react";
import { frameworks } from "@/config/frameworks";
import { FrameworkIcon } from "@/components/ui/framework-icon";
import { useAuth } from "@/hooks/use-auth";

const ROTATING_WORDS = ["real-time", "one click", "zero deploys", "instantly"];

export function SwitchyHeroActions() {
  const [wordIndex, setWordIndex] = React.useState(0);
  const { isAuthenticated } = useAuth();

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="mpt-composer flex w-full min-w-0 flex-col items-center gap-6 text-center">
      {/* Classic Switchy rotating phrase badge styled in Mosaic glass (auto-hugs active word width) */}
      <motion.div
        layout
        transition={{ layout: { type: "spring", stiffness: 420, damping: 34 } }}
        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mpt-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--mpt-fg-muted)] backdrop-blur-[20px] [-webkit-backdrop-filter:blur(20px)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft),0_6px_20px_rgba(0,0,0,.08)]"
      >
        <span
          aria-hidden="true"
          className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--mpt-a2)]/20 text-[var(--mpt-a2)]"
        >
          <Sparkles className="h-3 w-3" />
        </span>
        <span className="shrink-0">Switch apps in</span>
        <motion.span
          layout
          className="relative inline-flex items-center overflow-hidden font-semibold text-[var(--mpt-fg)]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={ROTATING_WORDS[wordIndex]}
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="whitespace-nowrap pr-0.5 text-[var(--mpt-a2)]"
            >
              {ROTATING_WORDS[wordIndex]}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </motion.div>

      {/* Classic Switchy subheadline */}
      <p className="m-0 max-w-[54ch] text-[clamp(15px,1.35vw,17.5px)] leading-[1.6] text-[var(--mpt-fg-subtle)] [text-shadow:var(--mpt-text-shadow)] [text-wrap:pretty]">
        Switch between live, maintenance, and custom modes instantly. No code
        changes. No redeployments. Just one click.
      </p>

      {/* Primary CTAs */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <Link
          href={isAuthenticated ? "/dashboard" : "/login"}
          className="group inline-flex h-[48px] items-center gap-2 rounded-full px-7 text-[15px] font-semibold no-underline transition-all duration-300 [background:linear-gradient(160deg,var(--mpt-a1),var(--mpt-a2)_55%,var(--mpt-a3))] text-[var(--mpt-ink)] [box-shadow:inset_0_1px_0_rgba(255,255,255,.45),0_10px_28px_var(--mpt-glow)] hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
        >
          <span>{isAuthenticated ? "Open Dashboard" : "Get Started Free"}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
        <Link
          href="/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-[48px] items-center gap-2 rounded-full bg-[var(--mpt-surface)] px-6 text-[15px] font-medium text-[var(--mpt-fg)] no-underline backdrop-blur-[20px] [-webkit-backdrop-filter:blur(20px)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-mid)] transition-all duration-200 hover:bg-[var(--mpt-surface-strong)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
        >
          View Documentation
        </Link>
      </div>

      {/* Classic Switchy 3 feature pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        {[
          { icon: Shield, label: "Secure by default" },
          { icon: Globe, label: "Works with any stack" },
          { icon: Zap, label: "Sub-100ms response" },
        ].map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mpt-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--mpt-fg-muted)] backdrop-blur-[16px] [-webkit-backdrop-filter:blur(16px)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft)]"
          >
            <Icon className="h-3.5 w-3.5 text-[var(--mpt-a2)]" />
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* Works with your favorite stack infinite marquee */}
      <div className="mt-2 w-full max-w-[680px]">
        <p className="mb-3 flex items-center justify-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--mpt-fg-subtle)]">
          <span className="h-px w-8 bg-current opacity-25" aria-hidden="true" />
          Works with your favorite stack
          <span className="h-px w-8 bg-current opacity-25" aria-hidden="true" />
        </p>

        <div
          className="group relative overflow-hidden rounded-xl [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]"
          aria-label="Supported frameworks"
        >
          <div className="flex w-max animate-switchy-marquee py-1.5 group-hover:[animation-play-state:paused]">
            {[0, 1].map((setIndex) => (
              <div
                key={setIndex}
                className="flex shrink-0 gap-2.5 pr-2.5"
                aria-hidden={setIndex === 1}
              >
                {frameworks.map((fw) => (
                  <div
                    key={`${setIndex}-${fw.label}`}
                    className="flex shrink-0 items-center gap-2 rounded-xl bg-[var(--mpt-surface)] px-3.5 py-2 backdrop-blur-[18px] [-webkit-backdrop-filter:blur(18px)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft)] transition-colors hover:bg-[var(--mpt-surface-strong)]"
                  >
                    <FrameworkIcon svg={fw.svg} hex={fw.hex} size={16} />
                    <span className="whitespace-nowrap text-[13px] font-semibold text-[var(--mpt-fg)]">
                      {fw.label}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
