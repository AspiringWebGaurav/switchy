import * as React from "react";
import { APP_NAME } from "@/config/constants";

/**
 * Canonical Switchy brand mark geometry — single source of truth across
 * headers, sidebars, footers, loaders, favicons, and templates.
 */
export const SWITCHY_LOGO_VIEWBOX = "0 0 34 34";
export const SWITCHY_LOGO_RADIUS = 9;
export const SWITCHY_LOGO_PATH = "M9 7h16v4H13v4h12v12H9v-4h12v-4H9Z";

export type LogoMarkTone = "auto" | "dark" | "light";

interface LogoMarkProps {
  className?: string;
  size?: number;
  tone?: LogoMarkTone;
  ariaHidden?: boolean;
}

export function LogoMark({
  className = "h-8 w-8",
  size,
  tone = "auto",
  ariaHidden = true,
}: LogoMarkProps) {
  const bg =
    tone === "dark"
      ? "#0f172a"
      : tone === "light"
      ? "#f4f4f5"
      : "var(--switchy-mark-bg, var(--mpt-mark-bg, #f4f4f5))";
  const fg =
    tone === "dark"
      ? "#f8fafc"
      : tone === "light"
      ? "#0b0b0d"
      : "var(--switchy-mark-fg, var(--mpt-mark-fg, #0b0b0d))";

  return (
    <svg
      width={size}
      height={size}
      viewBox={SWITCHY_LOGO_VIEWBOX}
      fill="none"
      shapeRendering="geometricPrecision"
      aria-hidden={ariaHidden}
      focusable="false"
      className={className}
    >
      <rect width="34" height="34" rx={SWITCHY_LOGO_RADIUS} fill={bg} />
      <path d={SWITCHY_LOGO_PATH} fill={fg} />
    </svg>
  );
}

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  tone?: LogoMarkTone;
  textClassName?: string;
}

const sizeMap = {
  sm: { box: "h-7 w-7", text: "text-base" },
  md: { box: "h-8 w-8", text: "text-lg" },
  lg: { box: "h-10 w-10", text: "text-2xl" },
};

export function Logo({
  size = "md",
  showText = true,
  tone = "auto",
  textClassName,
}: LogoProps) {
  const s = sizeMap[size];
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={`${s.box} shrink-0`} tone={tone} />
      {showText && (
        <span
          className={
            textClassName ??
            `font-semibold tracking-tight ${
              tone === "dark"
                ? "text-slate-900"
                : tone === "light"
                ? "text-[#f5f5f6]"
                : ""
            } ${s.text}`
          }
        >
          {APP_NAME}
        </span>
      )}
    </span>
  );
}
