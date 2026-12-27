"use client";

import * as React from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import {
  Check,
  Copy,
  Hash,
  Info,
  Lightbulb,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { IntegrationTab } from "@/features/docs/data/docs-data";

export function AnchorHeading({
  id,
  level = 2,
  children,
  className,
  onCopyLink,
}: {
  id: string;
  level?: 1 | 2 | 3;
  children: React.ReactNode;
  className?: string;
  onCopyLink?: (id: string) => void;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    window.history.replaceState(null, "", `#${id}`);
    setCopied(true);
    onCopyLink?.(id);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const baseClass =
    level === 1
      ? "text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.15] font-semibold tracking-tight text-slate-900 dark:text-[#f5f5f6]"
      : level === 2
      ? "text-[clamp(1.3rem,2.5vw,1.6rem)] leading-[1.25] font-semibold tracking-tight text-slate-900 dark:text-[#f5f5f6] pb-3 border-b border-slate-900/10 dark:border-white/10"
      : "text-base sm:text-lg leading-snug font-semibold tracking-tight text-slate-900 dark:text-[#f5f5f6]";

  const Tag = level === 1 ? "h1" : level === 2 ? "h2" : "h3";

  return (
    <Tag
      id={id}
      className={cn(
        "group scroll-mt-28 lg:scroll-mt-24 flex items-center gap-2 text-balance",
        baseClass,
        className
      )}
    >
      <span className="min-w-0">{children}</span>
      <a
        href={`#${id}`}
        onClick={handleCopy}
        aria-label={`Copy link to ${typeof children === "string" ? children : id}`}
        title={copied ? "Link copied" : "Copy anchor link"}
        className={cn(
          "inline-flex h-10 w-10 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-md border transition-all",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d0e8]",
          copied
            ? "opacity-100 border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
            : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 border-slate-900/10 dark:border-white/10 text-slate-400 hover:text-slate-900 dark:text-white/40 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10"
        )}
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Hash className="h-3.5 w-3.5" />}
      </a>
    </Tag>
  );
}

export function SpotlightPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, rgba(184, 208, 232, 0.22), transparent 65%)`;

  return (
    <div
      onMouseMove={handleMouseMove}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820]",
        className
      )}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: spotlight }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function CodeBlock({
  code,
  filename,
  language,
  className,
}: {
  code: string;
  filename?: string;
  language?: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#0d1016] text-slate-800 dark:text-slate-100 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-900/8 dark:border-white/10 bg-slate-50/90 dark:bg-white/[0.03] px-4 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate font-mono text-xs text-slate-600 dark:text-slate-300">
            {filename ?? language ?? "code"}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied" : "Copy code"}
          className="inline-flex h-10 sm:h-7 shrink-0 items-center gap-1.5 rounded-md border border-slate-900/10 dark:border-white/10 bg-white dark:bg-white/5 px-3 sm:px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d0e8]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto overscroll-x-contain p-3.5 sm:p-4 [-webkit-overflow-scrolling:touch]">
        <pre className="font-mono text-[12px] sm:text-[13px] leading-6 text-slate-800 dark:text-slate-100 whitespace-pre">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

export function CodeTabs({
  tabs,
  layoutId = "docs-code-tab",
}: {
  tabs: IntegrationTab[];
  layoutId?: string;
}) {
  const [activeId, setActiveId] = React.useState(tabs[0]?.id ?? "");
  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];

  if (!activeTab) return null;

  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label="Integration stacks"
        className="flex flex-nowrap overflow-x-auto sm:flex-wrap sm:overflow-visible gap-1.5 rounded-xl border border-slate-900/10 dark:border-white/10 bg-slate-900/[0.03] dark:bg-white/[0.03] p-1.5 [-webkit-overflow-scrolling:touch]"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                "relative shrink-0 min-h-[44px] sm:min-h-[38px] rounded-lg px-3.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap",
                isActive
                  ? "text-slate-900 dark:text-[#0c0f16]"
                  : "text-slate-600 dark:text-[#a3a3ab] hover:text-slate-900 dark:hover:text-white"
              )}
            >
              {isActive ? (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-lg bg-white dark:bg-[#b8d0e8] shadow-sm border border-slate-900/10 dark:border-transparent"
                />
              ) : null}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <CodeBlock
        code={activeTab.code}
        filename={activeTab.filename}
        language={activeTab.language}
      />
      <p className="text-sm text-slate-600 dark:text-[#a3a3ab]">{activeTab.note}</p>
    </div>
  );
}

const CALLOUT_STYLES = {
  info: {
    icon: Info,
    wrap: "border-sky-500/25 bg-sky-500/[0.07] dark:bg-sky-400/[0.08]",
    title: "text-sky-900 dark:text-sky-200",
    body: "text-sky-900/80 dark:text-sky-100/80",
    iconColor: "text-sky-600 dark:text-sky-300",
  },
  tip: {
    icon: Lightbulb,
    wrap: "border-emerald-500/25 bg-emerald-500/[0.07] dark:bg-emerald-400/[0.08]",
    title: "text-emerald-900 dark:text-emerald-200",
    body: "text-emerald-900/80 dark:text-emerald-100/80",
    iconColor: "text-emerald-600 dark:text-emerald-300",
  },
  warning: {
    icon: AlertTriangle,
    wrap: "border-amber-500/30 bg-amber-500/[0.08] dark:bg-amber-400/[0.08]",
    title: "text-amber-950 dark:text-amber-200",
    body: "text-amber-900/85 dark:text-amber-100/80",
    iconColor: "text-amber-600 dark:text-amber-300",
  },
  security: {
    icon: ShieldCheck,
    wrap: "border-slate-900/15 dark:border-[#b8d0e8]/25 bg-slate-900/[0.04] dark:bg-[#b8d0e8]/[0.06]",
    title: "text-slate-900 dark:text-[#e6eef7]",
    body: "text-slate-700 dark:text-[#c9cad1]",
    iconColor: "text-slate-700 dark:text-[#b8d0e8]",
  },
};

export function Callout({
  variant = "info",
  title,
  children,
}: {
  variant?: keyof typeof CALLOUT_STYLES;
  title: string;
  children: React.ReactNode;
}) {
  const s = CALLOUT_STYLES[variant];
  const Icon = s.icon;

  return (
    <div className={cn("rounded-xl border p-4 sm:p-5", s.wrap)}>
      <div className="flex items-start gap-3">
        <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", s.iconColor)} />
        <div className="min-w-0 space-y-1">
          <p className={cn("text-sm font-semibold", s.title)}>{title}</p>
          <div className={cn("text-sm leading-6", s.body)}>{children}</div>
        </div>
      </div>
    </div>
  );
}

export function EndpointCard({
  method,
  path,
  summary,
  params,
  response,
}: {
  method: string;
  path: string;
  summary: string;
  params: { name: string; required?: boolean; location: string; desc: string }[];
  response?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] overflow-hidden">
      <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-900/10 dark:border-white/10 px-4 py-3 sm:px-5">
        <span className="inline-flex items-center rounded-md bg-emerald-500/12 border border-emerald-500/25 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {method}
        </span>
        <code className="font-mono text-sm font-medium text-slate-900 dark:text-[#f5f5f6] break-all">
          {path}
        </code>
      </div>
      <div className="p-4 sm:p-5 space-y-4">
        <p className="text-sm text-slate-600 dark:text-[#a3a3ab] leading-6">{summary}</p>
        {params.length > 0 ? (
          <div className="overflow-x-auto -mx-1 px-1">
            <table className="w-full min-w-[440px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/10 dark:border-white/10 text-xs text-slate-500 dark:text-[#8e9099]">
                  <th className="pb-2 pr-4 font-medium">Parameter</th>
                  <th className="pb-2 pr-4 font-medium">In</th>
                  <th className="pb-2 font-medium">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/6 dark:divide-white/6">
                {params.map((p) => (
                  <tr key={p.name}>
                    <td className="py-2.5 pr-4 align-top font-mono text-xs text-slate-900 dark:text-[#f5f5f6] whitespace-nowrap">
                      {p.name}
                      {p.required ? (
                        <span className="ml-1.5 text-[11px] font-sans font-medium text-rose-600 dark:text-rose-300">
                          required
                        </span>
                      ) : null}
                    </td>
                    <td className="py-2.5 pr-4 align-top text-xs text-slate-500 dark:text-[#8e9099]">
                      {p.location}
                    </td>
                    <td className="py-2.5 align-top text-xs sm:text-sm text-slate-600 dark:text-[#a3a3ab]">
                      {p.desc}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {response ? <CodeBlock code={response} filename="Response JSON" language="json" /> : null}
      </div>
    </div>
  );
}
