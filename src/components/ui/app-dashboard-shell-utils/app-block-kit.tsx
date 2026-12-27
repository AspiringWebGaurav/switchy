"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";

/* ----------------------------------------------------------------------------------------------------------
 * Theme & layout primitives for @isaiahbjork/app-dashboard-shell
 * -------------------------------------------------------------------------------------------------------- */

export type AppBlockTheme = "light" | "dark" | "auto";

export const blockRoot =
  "bjork-dashboard @container flex min-w-0 bg-[var(--bjork-bg)] text-[color:var(--bjork-text)] antialiased";

export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--bjork-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--bjork-ring-offset)]";

export function useAppBlockTheme(theme: AppBlockTheme = "auto"): {
  resolved: "light" | "dark";
  style: CSSProperties;
} {
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    if (theme !== "auto" || typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [theme]);

  const resolved: "light" | "dark" =
    theme === "auto" ? (systemDark ? "dark" : "light") : theme;

  return {
    resolved,
    style: {
      colorScheme: resolved,
    },
  };
}

export function useBlockReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function useElementWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => setWidth(el.getBoundingClientRect().width);
    update();
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

export function useAnnouncer() {
  const [message, setMessage] = useState("");
  const timerRef = useRef<number | null>(null);

  const announce = useCallback((next: string) => {
    setMessage("");
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setMessage(next), 16);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const region = (
    <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {message}
    </span>
  );

  return { announce, region };
}

/* ----------------------------------------------------------------------------------------------------------
 * UI Controls
 * -------------------------------------------------------------------------------------------------------- */

export interface BlockButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
}

export function BlockButton({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: BlockButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-8 px-3 text-[12.5px]" : "h-9 px-3.5 text-[13px]",
        variant === "primary" &&
          "bg-[var(--blk-accent-fill)] text-[color:var(--blk-accent-fill-ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.16)] hover:brightness-105",
        variant === "secondary" &&
          "border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] text-[color:var(--bjork-text)] shadow-[var(--bjork-shadow-soft)] hover:border-[color:var(--bjork-border-strong)] hover:bg-[var(--bjork-surface-hover)]",
        variant === "ghost" &&
          "text-[color:var(--bjork-text-medium)] hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)]",
        variant === "danger" &&
          "border border-[color:var(--blk-error-soft)] bg-[var(--blk-error-soft)] text-[color:var(--blk-error)] hover:brightness-95",
        "[&>svg]:size-[15px] [&>svg]:shrink-0",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  size?: "sm" | "md";
  pressed?: boolean;
}

export function IconButton({
  label,
  size = "md",
  pressed,
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[9px] text-[color:var(--bjork-text-muted)] transition-colors duration-150 hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)] disabled:cursor-not-allowed disabled:opacity-40",
        size === "sm" ? "size-7 [&>svg]:size-[15px]" : "size-8 [&>svg]:size-[16px]",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

export function Kbd({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <kbd
      className={cn(
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] border border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] px-1 font-mono text-[10.5px] font-medium leading-none text-[color:var(--bjork-text-soft)]",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

export function InitialsAvatar({
  name,
  size = 28,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : (parts[0]?.slice(0, 2) || "U").toUpperCase();

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.38)) }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-[color:var(--bjork-border-strong)] bg-[var(--bjork-surface-active)] font-mono font-semibold text-[color:var(--bjork-text-medium)]",
        className,
      )}
    >
      {initials}
    </span>
  );
}

export function BlockDrawer({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={label}>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-[272px] max-w-[85vw] flex-col border-r border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] shadow-2xl">
        {children}
      </aside>
    </div>
  );
}
