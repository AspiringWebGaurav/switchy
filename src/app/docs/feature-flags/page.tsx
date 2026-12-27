import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/config/seo";
import { DocsShell } from "@/features/docs/components/docs-shell";
import {
  AnchorHeading,
  Callout,
  CodeBlock,
} from "@/features/docs/components/docs-primitives";
import type { TocItem } from "@/features/docs/data/docs-data";

export const metadata: Metadata = {
  title: "Feature Flags",
  description: `Simple guide to using mode-based feature flags with ${SITE_NAME}.`,
  alternates: {
    canonical: `${SITE_URL}/docs/feature-flags`,
  },
};

const TOC: TocItem[] = [
  { id: "overview", label: "Overview", level: 2 },
  { id: "simple-idea", label: "The simple idea", level: 2 },
  { id: "examples", label: "Real-world examples", level: 2 },
  { id: "implementation", label: "How to add it", level: 2 },
  { id: "real-time-updates", label: "Instant updates (SSE)", level: 2 },
  { id: "common-mistakes", label: "Common mistakes", level: 2 },
  { id: "best-practices", label: "Best practices", level: 2 },
];

export default function DocsFeatureFlagsPage() {
  return (
    <DocsShell toc={TOC}>
      <article className="space-y-12">
        <div className="space-y-4">
          <nav
            className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#8e9099]"
            aria-label="Breadcrumb"
          >
            <Link
              href="/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Docs
            </Link>
            <span>/</span>
            <span className="text-slate-900 dark:text-[#f5f5f6] font-medium">
              Feature flags
            </span>
          </nav>

          <AnchorHeading id="overview" level={1}>
            Feature Flags Guide
          </AnchorHeading>
          <p className="text-base sm:text-lg leading-7 text-slate-600 dark:text-[#b4b7c2]">
            {SITE_NAME} makes feature control simple. Instead of juggling dozens
            of confusing on/off flags, you pick one clear mode — like{" "}
            <code className="font-mono text-[0.9em]">live</code>,{" "}
            <code className="font-mono text-[0.9em]">maintenance</code>, or{" "}
            <code className="font-mono text-[0.9em]">incident</code> — and your
            app updates right away without a redeploy.
          </p>
        </div>

        <section className="space-y-4">
          <AnchorHeading id="simple-idea" level={2}>
            The simple idea
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Think of it like a traffic light for your app. When your site loads,
            it asks {SITE_NAME}: &quot;What mode should I show right now?&quot;
            In one quick reply, {SITE_NAME} tells your app whether to stay open,
            show a pause message, or send visitors to a status link.
          </p>
        </section>

        <section className="space-y-4">
          <AnchorHeading id="examples" level={2}>
            Real-world examples
          </AnchorHeading>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              {
                title: "Planned upgrade",
                desc: "Switch to Maintenance while you update your database, then flip straight back to Live when done.",
              },
              {
                title: "Emergency kill switch",
                desc: "Spot a bad bug? Switch to Incident or Outage in seconds so users see a friendly message instead of errors.",
              },
              {
                title: "Launch day countdown",
                desc: "Show Coming Soon or Launching Soon until everything is ready, then open the doors with one click.",
              },
              {
                title: "Custom announcement",
                desc: "Pick Custom to show any message, button text, and link (like a waitlist, promo, or new domain notice).",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-4 space-y-1.5"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                  {item.title}
                </p>
                <p className="text-xs sm:text-sm leading-6 text-slate-600 dark:text-[#a3a3ab]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <AnchorHeading id="implementation" level={2}>
            How to add it
          </AnchorHeading>
          <p className="text-sm text-slate-600 dark:text-[#a3a3ab]">
            <strong>Option 1 — Easiest (one script tag):</strong> Paste this
            inside your <code className="font-mono text-xs">&lt;head&gt;</code>.
            Notice it uses <code className="font-mono text-xs">?project=</code>.
          </p>
          <CodeBlock
            filename="index.html"
            language="html"
            code={`<script src="https://your-domain.com/switchy.js?project=YOUR_PROJECT_ID&key=pk_YOUR_PUBLIC_KEY"></script>`}
          />
          <p className="text-sm text-slate-600 dark:text-[#a3a3ab]">
            <strong>Option 2 — Check via API (full control):</strong> Use this
            when you want to draw your own screen or check the mode on your
            server. Notice it uses{" "}
            <code className="font-mono text-xs">?projectId=</code>.
          </p>
          <CodeBlock
            filename="check-mode.ts"
            language="ts"
            code={`export async function getAppMode() {
  try {
    const res = await fetch(
      "https://your-domain.com/api/v1/decide?projectId=YOUR_PROJECT_ID&key=pk_YOUR_PUBLIC_KEY"
    );
    if (!res.ok) return { mode: "live" };

    const { data } = await res.json();
    return data ?? { mode: "live" };
  } catch {
    // Always stay online if the network fails
    return { mode: "live" };
  }
}

const current = await getAppMode();

if (current.mode === "maintenance") {
  // Show your maintenance screen
} else if (current.mode === "custom") {
  // Show current.message, current.buttonText, current.redirect
} else {
  // Run your normal app
}`}
          />
        </section>

        <section className="space-y-4">
          <AnchorHeading id="real-time-updates" level={2}>
            Instant updates (SSE)
          </AnchorHeading>
          <Callout variant="info" title="Opt-in live stream (zero polling)">
            If you want your app to react the second you click a button in the
            dashboard, connect to{" "}
            <code className="font-mono text-xs">
              /api/v1/events/[projectId]?key=pk_...
            </code>
            . Switchy sends a small heartbeat every 25 seconds, reconnects
            safely with <code className="font-mono text-xs">retry: 60000</code>,
            and replays missed events using{" "}
            <code className="font-mono text-xs">Last-Event-ID</code>.
          </Callout>
        </section>

        <section className="space-y-4">
          <AnchorHeading id="common-mistakes" level={2}>
            Common mistakes to avoid
          </AnchorHeading>
          <ul className="space-y-2.5 text-sm sm:text-base leading-7 text-slate-600 dark:text-[#a3a3ab] list-disc pl-5">
            <li>
              <strong className="text-slate-900 dark:text-[#f5f5f6]">
                Mixing up parameter names:
              </strong>{" "}
              use <code className="font-mono text-xs">project</code> for{" "}
              <code className="font-mono text-xs">/switchy.js</code>, and{" "}
              <code className="font-mono text-xs">projectId</code> for{" "}
              <code className="font-mono text-xs">/api/v1/decide</code>.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-[#f5f5f6]">
                Forgetting to click Activate:
              </strong>{" "}
              new projects stay in pending mode (always returning{" "}
              <code className="font-mono text-xs">live</code>) until you activate
              them inside the dashboard.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-[#f5f5f6]">
                Hiding overlays on localhost:
              </strong>{" "}
              if you test locally and see nothing, check whether dev-site
              suppression is turned on in your Project Settings.
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <AnchorHeading id="best-practices" level={2}>
            Best practices
          </AnchorHeading>
          <ul className="space-y-2.5 text-sm sm:text-base leading-7 text-slate-600 dark:text-[#a3a3ab] list-disc pl-5">
            <li>
              <strong className="text-slate-900 dark:text-[#f5f5f6]">
                Always fail open:
              </strong>{" "}
              if Switchy cannot be reached, default to{" "}
              <code className="font-mono text-xs">live</code> so users are never
              locked out.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-[#f5f5f6]">
                Let caching do the work:
              </strong>{" "}
              <code className="font-mono text-xs">/api/v1/decide</code> already
              caches for <code className="font-mono text-xs">s-maxage=5</code>,
              so you do not need to spam requests.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-[#f5f5f6]">
                Write clear messages:
              </strong>{" "}
              tell visitors <em>why</em> the site is paused and roughly{" "}
              <em>when</em> it will be back.
            </li>
          </ul>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/10 dark:border-white/10 pt-8">
          <Link
            href="/docs"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm text-slate-600 dark:text-[#a3a3ab] hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            All documentation
          </Link>
          <Link
            href="/docs/mode-switching"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-slate-900 dark:text-[#b8d0e8] hover:underline underline-offset-4"
          >
            Mode switching guide
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </DocsShell>
  );
}
