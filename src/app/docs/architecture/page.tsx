import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Server, Database, Radio, Shield, HardDrive } from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/config/seo";
import { DocsShell } from "@/features/docs/components/docs-shell";
import { AnchorHeading, Callout } from "@/features/docs/components/docs-primitives";
import { LIMITS_TABLE, type TocItem } from "@/features/docs/data/docs-data";

export const metadata: Metadata = {
  title: "Architecture",
  description: `Plain-English overview of how ${SITE_NAME} stays fast, safe, and low-cost.`,
  alternates: {
    canonical: `${SITE_URL}/docs/architecture`,
  },
};

const TOC: TocItem[] = [
  { id: "overview", label: "The big picture", level: 2 },
  { id: "request-flow", label: "What happens on a visit", level: 2 },
  { id: "sse-architecture", label: "Live updates (SSE)", level: 2 },
  { id: "caching-limits", label: "Caching & limits", level: 2 },
  { id: "resilience", label: "Health & safe fallbacks", level: 2 },
  { id: "backups", label: "Backups & restore", level: 2 },
  { id: "security", label: "Security in plain words", level: 2 },
];

export default function DocsArchitecturePage() {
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
              Architecture
            </span>
          </nav>

          <AnchorHeading id="overview" level={1}>
            Architecture Overview
          </AnchorHeading>
          <p className="text-base sm:text-lg leading-7 text-slate-600 dark:text-[#b4b7c2]">
            {SITE_NAME} is built to be{" "}
            <strong className="text-slate-900 dark:text-[#f5f5f6]">fast</strong>,{" "}
            <strong className="text-slate-900 dark:text-[#f5f5f6]">safe</strong>,
            and{" "}
            <strong className="text-slate-900 dark:text-[#f5f5f6]">
              low-cost
            </strong>{" "}
            (zero background polling on Hobby plans). It uses smart caching in
            front of a reliable database so your apps get quick answers without
            extra load.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              icon: Server,
              title: "Edge CDN + Next.js App Router",
              desc: "Serves the website, the /switchy.js script, and cached mode replies close to your users.",
            },
            {
              icon: Database,
              title: "Firestore + Upstash Redis",
              desc: "Firestore permanently saves your settings. Redis keeps a short-term fast copy for speedy reads.",
            },
            {
              icon: Radio,
              title: "Opt-in Live Stream (SSE)",
              desc: "Only runs when you turn it on. Sends heartbeats every 25s and closes cleanly before 60s.",
            },
            {
              icon: Shield,
              title: "Key Check + Rate Limits",
              desc: "Checks your public key and rate limit before reading cache — up to 60 requests per minute per IP/project.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-5 space-y-2"
            >
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900/[0.06] dark:bg-[#b8d0e8]/15 text-slate-800 dark:text-[#b8d0e8]">
                <item.icon className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                {item.title}
              </p>
              <p className="text-xs sm:text-sm leading-5 text-slate-600 dark:text-[#a3a3ab]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <section className="space-y-4">
          <AnchorHeading id="request-flow" level={2}>
            What happens on a visit
          </AnchorHeading>
          <p className="text-sm sm:text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Every time a visitor opens your website, here is the journey in 5
            simple steps:
          </p>
          <ol className="space-y-2.5 text-sm sm:text-base leading-7 text-slate-600 dark:text-[#a3a3ab] list-decimal pl-5">
            <li>
              Your site requests{" "}
              <code className="font-mono text-xs">/switchy.js</code> or{" "}
              <code className="font-mono text-xs">/api/v1/decide</code> with
              your Project ID and public key.
            </li>
            <li>
              Switchy checks the rate limit (60 req/min/IP/project) so spam
              cannot slow things down.
            </li>
            <li>
              Switchy verifies that your{" "}
              <code className="font-mono text-xs">pk_</code> key matches the
              project.
            </li>
            <li>
              If Redis already has a fresh answer (cached for 30 seconds), it
              returns it immediately.
            </li>
            <li>
              Otherwise, Switchy reads Firestore, applies your visibility rules
              and custom template, saves a copy in Redis, and sends the reply.
            </li>
          </ol>
        </section>

        <section className="space-y-4">
          <AnchorHeading id="sse-architecture" level={2}>
            Live updates (SSE)
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            When you open a live stream at{" "}
            <code className="font-mono text-xs">/api/v1/events/[projectId]</code>
            , Switchy sends real-time events called{" "}
            <code className="font-mono text-xs">connected</code>,{" "}
            <code className="font-mono text-xs">mode</code>,{" "}
            <code className="font-mono text-xs">settings</code>,{" "}
            <code className="font-mono text-xs">audit</code>, and{" "}
            <code className="font-mono text-xs">end</code>. Each stream runs for
            up to 60 seconds and closes politely — so it stays safe on free
            serverless plans while supporting catch-up via{" "}
            <code className="font-mono text-xs">Last-Event-ID</code>.
          </p>
        </section>

        <section className="space-y-4">
          <AnchorHeading id="caching-limits" level={2}>
            Caching &amp; limits
          </AnchorHeading>
          <div className="overflow-x-auto rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820]">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/10 dark:border-white/10 text-xs text-slate-500 dark:text-[#8e9099]">
                  <th className="px-4 py-3 font-medium">Setting</th>
                  <th className="px-4 py-3 font-medium">Value</th>
                  <th className="px-4 py-3 font-medium">What it means</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/6 dark:divide-white/6">
                {LIMITS_TABLE.map((row) => (
                  <tr key={row.label}>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-[#f5f5f6]">
                      {row.label}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-[#b8d0e8] whitespace-nowrap">
                      {row.value}
                    </td>
                    <td className="px-4 py-3 text-xs sm:text-sm text-slate-600 dark:text-[#a3a3ab]">
                      {row.scope}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <AnchorHeading id="resilience" level={2}>
            Health &amp; safe fallbacks
          </AnchorHeading>
          <p className="text-sm sm:text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Switchy protects every external call (Firebase and Redis) with
            timeouts and circuit breakers. If a dependency slows down or goes
            offline, Switchy gracefully degrades instead of crashing. You can
            always check live status at{" "}
            <code className="font-mono text-xs">GET /api/v1/health</code>.
          </p>
        </section>

        <section className="space-y-4">
          <AnchorHeading id="backups" level={2}>
            Backups &amp; restore
          </AnchorHeading>
          <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-5 flex gap-4">
            <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900/[0.06] dark:bg-[#b8d0e8]/15 text-slate-800 dark:text-[#b8d0e8]">
              <HardDrive className="h-4 w-4" />
            </div>
            <p className="text-xs sm:text-sm leading-6 text-slate-600 dark:text-[#a3a3ab]">
              Every project supports instant backup and restore via the
              dashboard or API (
              <code className="font-mono text-xs">/backup</code> and{" "}
              <code className="font-mono text-xs">/restore</code>). When{" "}
              <code className="font-mono text-xs">BACKUP_ENCRYPTION_KEY</code>{" "}
              is configured, backups are encrypted with AES-256-GCM and verified
              with SHA-256 checksums before restoring.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <AnchorHeading id="security" level={2}>
            Security in plain words
          </AnchorHeading>
          <Callout variant="security" title="Safe keys & fail-open design">
            Public keys (<code className="font-mono text-xs">pk_...</code>) can
            only read public mode state — never edit your project. Session
            cookies are HTTP-only so browser scripts cannot steal them, and
            custom messages are escaped against XSS. If anything unexpected ever
            happens, <code className="font-mono text-xs">/switchy.js</code>{" "}
            safely falls back to{" "}
            <code className="font-mono text-xs">
              &#123;&quot;mode&quot;:&quot;live&quot;&#125;
            </code>
            .
          </Callout>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/10 dark:border-white/10 pt-8">
          <Link
            href="/docs/mode-switching"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm text-slate-600 dark:text-[#a3a3ab] hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Mode switching
          </Link>
          <Link
            href="/docs"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-slate-900 dark:text-[#b8d0e8] hover:underline underline-offset-4"
          >
            Back to all docs
          </Link>
        </div>
      </article>
    </DocsShell>
  );
}
