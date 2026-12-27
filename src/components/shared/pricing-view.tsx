"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Minus } from "lucide-react";
import { ComingSoonSpecimen } from "@/components/shared/coming-soon-specimen";

interface PlanItem {
  id: string;
  name: string;
  monthly: number;
  yearly: number;
  blurb: string;
  cta: string;
  href: string;
  featured: boolean;
  items: string[];
}

const PLANS: PlanItem[] = [
  {
    id: "hobby",
    name: "Hobby",
    monthly: 0,
    yearly: 0,
    blurb:
      "Zero-burn defaults for personal sites, side projects, and local development.",
    cta: "Get started free",
    href: "/login",
    featured: false,
    items: [
      "Unlimited local testing",
      "Key-verified edge decisions",
      "Built-in Glass overlay layout",
      "On-demand audit log refresh",
      "21 built-in Switchy modes",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 12,
    yearly: 10,
    blurb:
      "For production apps needing custom templates, presets, and domain rules.",
    cta: "Open Dashboard",
    href: "/login",
    featured: true,
    items: [
      "Custom HTML & CSS templates",
      "Domain allowlist & blocklist",
      "Opt-in Live Stream SSE toggle",
      "Multi-project mode presets",
      "Scheduled mode windows",
    ],
  },
  {
    id: "team",
    name: "Team",
    monthly: 39,
    yearly: 31,
    blurb:
      "Shared mode governance with audit history across staging and production apps.",
    cta: "Read Documentation",
    href: "/docs",
    featured: false,
    items: [
      "Role-ready audit trail",
      "Priority Redis caching",
      "Dedicated integration support",
      "Custom SLA & webhooks",
      "Team workspace controls",
    ],
  },
];

interface ComparisonRow {
  feature: string;
  hobby: boolean | string;
  pro: boolean | string;
  team: boolean | string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  { feature: "Projects", hobby: "2", pro: "10", team: "Unlimited" },
  { feature: "Built-in Glass modes (21)", hobby: true, pro: true, team: true },
  { feature: "Custom overlay templates", hobby: false, pro: true, team: true },
  { feature: "Domain allowlist & blocklist", hobby: false, pro: true, team: true },
  { feature: "On-demand audit refresh", hobby: true, pro: true, team: true },
  { feature: "Opt-in Live Stream SSE", hobby: false, pro: true, team: true },
  { feature: "Priority Redis edge cache", hobby: false, pro: false, team: true },
  { feature: "Shared team audit trail", hobby: false, pro: false, team: true },
];

function renderCell(val: boolean | string) {
  if (typeof val === "string") {
    return <span className="font-medium tabular-nums">{val}</span>;
  }
  return val ? (
    <Check
      className="mx-auto h-4 w-4 text-[#0d9488]"
      strokeWidth={2.2}
      aria-label="Included"
    />
  ) : (
    <Minus
      className="mx-auto h-4 w-4 opacity-30"
      aria-label="Not included"
    />
  );
}

export function PricingView() {
  const [yearly, setYearly] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  const planCards = (
    <div className="space-y-5">
      {/* Billing toggle */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div
          role="group"
          aria-label="Billing interval"
          className="inline-flex items-center rounded-full border border-current/12 bg-current/[0.04] p-1"
        >
          {[
            { key: "monthly", label: "Monthly", value: false },
            { key: "yearly", label: "Yearly", value: true },
          ].map((opt) => {
            const active = yearly === opt.value;
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() => setYearly(opt.value)}
                className={`relative inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa7d6] sm:min-h-[38px] ${
                  active ? "text-[#0f172a] dark:text-[#0c0f16]" : "opacity-70 hover:opacity-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="pricing-billing-pill"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 30 }
                    }
                    className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-[#b8d0e8]"
                  />
                )}
                <span className="relative z-[1]">{opt.label}</span>
              </button>
            );
          })}
        </div>
        <span className="rounded-full border border-[#0d9488]/25 bg-[#0d9488]/10 px-2.5 py-1 text-xs font-semibold text-[#0d9488]">
          Save up to 20% yearly
        </span>
      </div>

      {/* Pricing cards grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {PLANS.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly;
          const billingLabel =
            price === 0
              ? "free forever"
              : yearly
                ? "billed yearly"
                : "billed monthly";

          return (
            <div
              key={plan.id}
              className={`flex min-w-0 flex-col rounded-2xl border p-5 transition-shadow sm:p-6 ${
                plan.featured
                  ? "border-[#0d9488]/45 bg-[#0d9488]/[0.06] shadow-lg shadow-[#0d9488]/10 md:col-span-2 lg:col-span-1"
                  : "border-current/12 bg-current/[0.03]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">{plan.name}</h2>
                {plan.featured && (
                  <span className="rounded-full bg-[#0d9488] px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wide text-white">
                    Popular
                  </span>
                )}
              </div>

              <p className="mt-2 min-h-[42px] text-[13.5px] leading-relaxed opacity-75">
                {plan.blurb}
              </p>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-[36px] font-semibold leading-none tracking-tight tabular-nums sm:text-[40px]">
                  ${price}
                </span>
                <span className="flex flex-col text-xs leading-tight opacity-65">
                  <span>/ month</span>
                  <span className="opacity-80">{billingLabel}</span>
                </span>
              </div>

              <Link
                href={plan.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                  plan.featured
                    ? "bg-[#0d9488] text-white hover:brightness-105"
                    : "border border-current/18 hover:bg-current/[0.06]"
                }`}
              >
                <span>{plan.cta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <ul className="mt-5 space-y-2.5 border-t border-current/10 pt-4 text-[13.5px] opacity-85">
                {plan.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0d9488]"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:gap-12 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
      {/* Header */}
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <span className="inline-flex items-center rounded-full border border-[#7aa7d6]/30 bg-[#7aa7d6]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#3b6da3] dark:border-[#b8d0e8]/30 dark:text-[#b8d0e8]">
          Pricing
        </span>
        <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          Simple &amp; Hobby-safe
        </h1>
        <p className="mx-auto max-w-[54ch] text-sm leading-relaxed opacity-75 sm:text-base">
          Everything is free during preview. Toggle between Switchy&apos;s live
          Glass modes below, or click{" "}
          <strong className="font-semibold opacity-100">Peek pricing</strong> to
          explore the full plans and comparison matrix.
        </p>
      </div>

      {/* Live Switchy Glass Specimen wrapping the real Pricing plans */}
      <ComingSoonSpecimen
        title="Pricing Coming Soon"
        subtitle="Something new is on the horizon."
        description="Everything is free while in preview. We'll publish simple plans when Switchy exits beta."
        ctaHref="/dashboard"
        ctaLabel="Open Dashboard"
      >
        {planCards}
      </ComingSoonSpecimen>

      {/* Real plan comparison table — responsive horizontal scroll on narrow screens */}
      <div className="w-full min-w-0 space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Compare plans
          </h2>
          <p className="text-sm opacity-70">
            Zero background polling burn on every tier, including Hobby.
          </p>
        </div>

        <div
          className="w-full overflow-x-auto rounded-2xl border border-current/12 bg-current/[0.02]"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-current/10 bg-current/[0.03]">
                <th className="px-4 py-3.5 font-semibold sm:px-5">Capability</th>
                <th className="px-4 py-3.5 text-center font-semibold sm:px-5">
                  Hobby
                </th>
                <th className="px-4 py-3.5 text-center font-semibold text-[#0d9488] sm:px-5">
                  Pro
                </th>
                <th className="px-4 py-3.5 text-center font-semibold sm:px-5">
                  Team
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.feature}
                  className="border-b border-current/8 last:border-b-0"
                >
                  <td className="px-4 py-3 opacity-85 sm:px-5">{row.feature}</td>
                  <td className="px-4 py-3 text-center sm:px-5">
                    {renderCell(row.hobby)}
                  </td>
                  <td className="px-4 py-3 text-center sm:px-5">
                    {renderCell(row.pro)}
                  </td>
                  <td className="px-4 py-3 text-center sm:px-5">
                    {renderCell(row.team)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs opacity-60 sm:hidden">
          Swipe horizontally to compare all plans.
        </p>
      </div>

      {/* Bottom reassurance strip */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-current/12 bg-current/[0.03] p-5 sm:grid-cols-3 sm:p-6">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold">Free while in preview</h3>
          <p className="text-[13px] leading-relaxed opacity-70">
            No credit card required. Full access to all 21 Switchy Glass modes
            while beta runs.
          </p>
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold">Hobby-safe by default</h3>
          <p className="text-[13px] leading-relaxed opacity-70">
            Static rendering and on-demand refresh prevent runaway serverless or
            polling usage.
          </p>
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold">Drop-in script</h3>
          <p className="text-[13px] leading-relaxed opacity-70">
            One lightweight script renders the exact Glass overlay shown in the
            specimen above.
          </p>
        </div>
      </div>
    </section>
  );
}
