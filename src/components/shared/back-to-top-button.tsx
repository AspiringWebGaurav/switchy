"use client";

import { useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUp } from "lucide-react";

interface BackToTopButtonProps {
  onClick: () => void;
  className?: string;
}

/**
 * Dynamic animated "Back to top" pill with a live scroll-progress ring,
 * dual-arrow launch hover choreography, and tactile spring press.
 */
export function BackToTopButton({
  onClick,
  className = "",
}: BackToTopButtonProps) {
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.button
      type="button"
      onClick={onClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.96, y: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={`group relative inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--mpt-border-soft,rgba(128,128,128,0.2))] bg-[var(--mpt-hover-bg,rgba(128,128,128,0.06))] py-1.5 pr-4 pl-2 text-[13.5px] font-medium text-[var(--mpt-fg-subtle,currentColor)] transition-colors duration-200 hover:border-[var(--mpt-a2,#0d9488)]/45 hover:text-[var(--mpt-fg,currentColor)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--mpt-a2,#0d9488)] sm:min-h-[36px] [-webkit-tap-highlight-color:transparent] ${className}`}
    >
      {/* Subtle hover glow */}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow: "0 0 20px -4px var(--mpt-glow, rgba(13,148,136,0.35))",
        }}
      />

      {/* Scroll-progress circular indicator with dual-arrow launch */}
      <span className="relative grid h-6 w-6 shrink-0 place-items-center">
        <svg
          className="absolute inset-0 h-full w-full -rotate-90"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeWidth="1.75"
          />
          <motion.circle
            cx="12"
            cy="12"
            r="10"
            fill="none"
            stroke="var(--mpt-a2, #0d9488)"
            strokeWidth="1.75"
            strokeLinecap="round"
            style={{
              pathLength: prefersReducedMotion ? 1 : smoothProgress,
            }}
          />
        </svg>

        <span className="relative grid h-3.5 w-3.5 place-items-center overflow-hidden">
          <motion.span
            animate={
              hovered && !prefersReducedMotion
                ? { y: -14, opacity: 0 }
                : { y: 0, opacity: 1 }
            }
            transition={{ type: "spring", stiffness: 450, damping: 30 }}
            className="col-start-1 row-start-1 grid place-items-center"
          >
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
          </motion.span>
          <motion.span
            animate={
              hovered && !prefersReducedMotion
                ? { y: 0, opacity: 1 }
                : { y: 14, opacity: 0 }
            }
            transition={{ type: "spring", stiffness: 450, damping: 30 }}
            className="col-start-1 row-start-1 grid place-items-center text-[var(--mpt-a2,#0d9488)]"
          >
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
          </motion.span>
        </span>
      </span>

      <span className="relative z-[1] whitespace-nowrap">Back to top</span>
    </motion.button>
  );
}
