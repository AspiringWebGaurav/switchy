import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Code2,
  Globe2,
  Palette,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { StudioShell } from "@/components/shared/studio-shell";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore Switchy's real-time mode control, custom overlay templates, key-verified edge caching, and Hobby-safe live streaming.",
  alternates: {
    canonical: "/features",
  },
};

const FEATURES = [
  {
    icon: Sliders,
    title: "Real-Time Mode Control",
    body: "Switch production apps between Live, Maintenance, Offline, Incident, or custom modes instantly—no rebuilds or DNS propagation waits.",
  },
  {
    icon: ShieldCheck,
    title: "Key-Verified Edge Decisions",
    body: "Every decision validates the project's public key before reading any Redis cache payload, preventing unauthorized leakage.",
  },
  {
    icon: Palette,
    title: "Custom Overlay Templates",
    body: "Render bespoke HTML/CSS screens for maintenance windows or fall back to the built-in lightweight glass layout.",
  },
  {
    icon: Globe2,
    title: "Domain & Dev Visibility Rules",
    body: "Control overlays with allowlists, blocklists, and per-port localhost suppression so local development stays effortless.",
  },
  {
    icon: Activity,
    title: "Hobby-Safe Audit & Opt-In SSE",
    body: "Zero background polling storms. Refresh audit history on demand and toggle Live Stream only when actively monitoring.",
  },
  {
    icon: Code2,
    title: "Drop-In Script Integration",
    body: "Embed one tiny switchy.js tag in Next.js, React, Vue, Svelte, or plain HTML with built-in 5-minute session caching.",
  },
];

export default function FeaturesPage() {
  return (
    <StudioShell fitViewport>
      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 sm:px-6 lg:px-8 py-6 md:py-3">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#b8d0e8]/30 bg-[#b8d0e8]/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#7aa7d6]">
              Capabilities
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-semibold tracking-tight leading-tight">
              Built for calm operations at any scale
            </h1>
            <p className="text-sm sm:text-[15px] opacity-75 leading-snug">
              Switchy blends real-time runtime control with the Mosaic ice design system—offline-safe to build, Hobby-safe to run.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link
              href="/login"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#b8d0e8] px-5 text-sm font-medium text-[#0c0f16] hover:brightness-105 transition"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-current/18 px-5 text-sm font-medium hover:bg-current/[0.05] transition"
            >
              Read docs
            </Link>
          </div>
        </div>

        <div className="mt-6 md:mt-5 grid gap-3.5 lg:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col rounded-2xl border border-current/12 bg-current/[0.03] p-4 lg:p-5 transition-colors hover:border-[#b8d0e8]/35 hover:bg-current/[0.045]"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#b8d0e8]/15 text-[#7aa7d6]">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <h2 className="text-[15px] font-semibold tracking-tight leading-snug">
                    {item.title}
                  </h2>
                </div>
                <p className="mt-2.5 text-[13px] opacity-75 leading-relaxed">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </StudioShell>
  );
}
