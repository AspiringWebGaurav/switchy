import * as React from "react";
import { LogoMark } from "@/components/shared/logo";

export type LogoLoaderSize = "xs" | "sm" | "md" | "lg" | "xl";

interface LogoLoaderProps {
  size?: LogoLoaderSize | number;
  className?: string;
  label?: string;
  text?: string;
  decorative?: boolean;
}

const SIZE_MAP: Record<LogoLoaderSize, number> = {
  xs: 16,
  sm: 24,
  md: 36,
  lg: 52,
  xl: 60,
};

/**
 * Animated Switchy official logo loader using xurl's compositor-thread GPU technique.
 * Uses the single canonical LogoMark SVG (zero SVG repaint) while animating a
 * subtle breathing scale/float and a razor-thin orbital ring on the GPU.
 */
export function LogoLoader({
  size = "md",
  className = "",
  label,
  text,
  decorative = false,
}: LogoLoaderProps) {
  const px = typeof size === "number" ? size : SIZE_MAP[size];
  const isCompact = px <= 28;
  const accessibleLabel = label ?? text ?? "Loading";

  return (
    <span
      role={decorative ? undefined : "status"}
      aria-label={decorative ? undefined : accessibleLabel}
      aria-hidden={decorative ? true : undefined}
      style={{ width: px, height: px }}
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none switchy-loader-ring ${
          isCompact ? "switchy-loader-ring-compact" : ""
        }`}
      />
      <span
        className="switchy-loader-mark"
        style={{ width: px, height: px }}
      >
        <LogoMark
          size={px}
          tone="auto"
          className="block h-full w-full drop-shadow-md"
        />
      </span>
    </span>
  );
}

/**
 * Full-viewport calm loading screen for Next.js App Router route transitions.
 * Pure official Switchy logo with ambient breathing halo and GPU orbital sweep.
 */
export function FullPageLoader({ text = "Loading Switchy" }: { text?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={text}
      className="switchy-loader-screen z-[9999] select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 sm:h-80 sm:w-80 rounded-full switchy-loader-halo"
      />
      <LogoLoader size="xl" decorative className="relative" />
      <span className="sr-only">{text}</span>
    </div>
  );
}

/**
 * Compact inline loading state for panels and sub-views.
 */
export function InlineLoader({ text }: { text?: string }) {
  return (
    <div
      role="status"
      aria-label={text || "Loading"}
      className="flex flex-col items-center justify-center gap-4 py-12 text-sm opacity-75"
    >
      <LogoLoader size="lg" decorative />
      {text ? <span>{text}</span> : null}
    </div>
  );
}
