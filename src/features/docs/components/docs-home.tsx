"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Database,
  Globe,
  Layers,
  Radio,
  Shield,
  Zap,
} from "lucide-react";
import { APP_NAME } from "@/config/constants";
import {
  DOCS_HOME_TOC,
  DOCS_MODES,
  INTEGRATION_TABS,
  LIMITS_TABLE,
  MANAGEMENT_API_ROUTES,
  MODE_CATEGORIES,
  SSE_SNIPPET,
  TROUBLESHOOTING_ITEMS,
} from "@/features/docs/data/docs-data";
import {
  AnchorHeading,
  Callout,
  CodeBlock,
  CodeTabs,
  EndpointCard,
  SpotlightPanel,
} from "@/features/docs/components/docs-primitives";
import { DocsShell } from "@/features/docs/components/docs-shell";
import { ModeApiPlayground } from "@/features/docs/components/mode-api-playground";
import { cn } from "@/lib/utils";

export function DocsHome() {
  const [copyToastId, setCopyToastId] = React.useState<string | null>(null);
  const [modeCategory, setModeCategory] =
    React.useState<(typeof MODE_CATEGORIES)[number]>("All");
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);
  const toastTimerRef = React.useRef<number | null>(null);

  const handleCopyLink = React.useCallback((id: string) => {
    setCopyToastId(id);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setCopyToastId(null), 1800);
  }, []);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const filteredModes = React.useMemo(
    () =>
      modeCategory === "All"
        ? DOCS_MODES
        : DOCS_MODES.filter((m) => m.category === modeCategory),
    [modeCategory]
  );

  return (
    <DocsShell toc={DOCS_HOME_TOC} copyToastId={copyToastId}>
      <article className="space-y-16 sm:space-y-20">
        {/* 1. What is Switchy */}
        <section className="space-y-6">
          <div className="space-y-4">
            <AnchorHeading id="what-is-switchy" level={1} onCopyLink={handleCopyLink}>
              {APP_NAME} Documentation
            </AnchorHeading>
            <p className="text-base sm:text-lg leading-7 text-slate-600 dark:text-[#b4b7c2]">
              {APP_NAME} is a real-time mode control layer for websites and apps. Switch
              any project between <code className="rounded bg-slate-900/6 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-900 dark:text-[#f5f5f6]">live</code>,{" "}
              <code className="rounded bg-slate-900/6 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-900 dark:text-[#f5f5f6]">maintenance</code>,{" "}
              <code className="rounded bg-slate-900/6 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-900 dark:text-[#f5f5f6]">incident</code>, or{" "}
              <code className="rounded bg-slate-900/6 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-900 dark:text-[#f5f5f6]">custom</code>{" "}
              in one click — without redeploying code or touching your server.
            </p>
          </div>

          <SpotlightPanel className="p-4 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-1.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/[0.06] dark:bg-[#b8d0e8]/15 text-slate-800 dark:text-[#b8d0e8]">
                  <Zap className="h-4 w-4" />
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                  No redeploys
                </p>
                <p className="text-sm leading-6 text-slate-600 dark:text-[#a3a3ab]">
                  Change modes, messages, and redirect URLs directly from the dashboard.
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/[0.06] dark:bg-[#b8d0e8]/15 text-slate-800 dark:text-[#b8d0e8]">
                  <Globe className="h-4 w-4" />
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                  Any tech stack
                </p>
                <p className="text-sm leading-6 text-slate-600 dark:text-[#a3a3ab]">
                  Drop one script tag into HTML/Next.js/React/Vue, or call the REST API.
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/[0.06] dark:bg-[#b8d0e8]/15 text-slate-800 dark:text-[#b8d0e8]">
                  <Shield className="h-4 w-4" />
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                  Fail-open safe
                </p>
                <p className="text-sm leading-6 text-slate-600 dark:text-[#a3a3ab]">
                  If anything fails or is unreachable, {APP_NAME} defaults to{" "}
                  <code className="font-mono text-xs">live</code> so users are never locked out.
                </p>
              </div>
            </div>
          </SpotlightPanel>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
            <a
              href="#quickstart"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-[#b8d0e8] px-4 py-2 text-sm font-medium text-white dark:text-[#0c0f16] transition-opacity hover:opacity-90"
            >
              Start in 2 minutes
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#playground"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-900/12 dark:border-white/12 bg-white dark:bg-[#161820] px-4 py-2 text-sm font-medium text-slate-800 dark:text-[#f5f5f6] transition-colors hover:bg-slate-900/5 dark:hover:bg-white/8"
            >
              Try live mode preview
            </a>
          </div>
        </section>

        {/* 2. How it works */}
        <section className="space-y-6">
          <AnchorHeading id="how-it-works" level={2} onCopyLink={handleCopyLink}>
            How it works
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Think of {APP_NAME} as a single switch sitting in front of your app&apos;s UI.
            Every time a user visits your site, the script or API checks the current mode
            through an edge-cached pipeline backed by Redis and Firestore.
          </p>

          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-4 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-3">
              {[
                {
                  icon: Globe,
                  title: "Your App / Browser",
                  meta: "Loads switchy.js or calls /decide",
                },
                {
                  icon: Layers,
                  title: "Edge CDN + Redis",
                  meta: "5s–60s CDN, 30s Redis decision cache",
                },
                {
                  icon: Database,
                  title: "Firestore + Event Bus",
                  meta: "Source of truth + opt-in SSE push",
                },
              ].map((node, i) => (
                <React.Fragment key={node.title}>
                  <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-slate-50 dark:bg-[#111216] p-4 space-y-1.5">
                    <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/[0.06] dark:bg-white/10 text-slate-700 dark:text-[#b8d0e8]">
                      <node.icon className="h-4 w-4" />
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                      {node.title}
                    </p>
                    <p className="text-xs leading-5 text-slate-500 dark:text-[#8e9099]">
                      {node.meta}
                    </p>
                  </div>
                  {i < 2 ? (
                    <ArrowRight className="hidden md:block h-4 w-4 text-slate-400 dark:text-white/30" />
                  ) : null}
                </React.Fragment>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-900/8 dark:border-white/8 bg-slate-50/80 dark:bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-600 dark:text-[#a3a3ab]">
              <span className="inline-flex items-center gap-1.5">
                <Radio className="h-3.5 w-3.5 text-emerald-500" />
                On key validation, Switchy returns the active mode, message, button text, redirect URL, visibility rules, and optional custom template.
              </span>
            </div>
          </div>
        </section>

        {/* 3. Quickstart */}
        <section className="space-y-6">
          <AnchorHeading id="quickstart" level={2} onCopyLink={handleCopyLink}>
            Quickstart
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Go from zero to live remote control in three steps.
          </p>

          <ol className="space-y-4">
            {[
              {
                num: "1",
                title: "Sign in and create a project",
                body: (
                  <>
                    Open <Link href="/login" className="underline underline-offset-4 hover:text-slate-900 dark:hover:text-white">Sign in</Link>, continue with Google, and create a new project from the dashboard. Its initial mode starts on <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-900/6 dark:bg-white/10">live</code>.
                  </>
                ),
              },
              {
                num: "2",
                title: "Copy your Project ID and Public Key",
                body: (
                  <>
                    Inside your project overview, copy your <strong>Project ID</strong> and your public key (prefixed with <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-900/6 dark:bg-white/10">pk_</code>). Both are safe for client-side use and scoped to that project.
                  </>
                ),
              },
              {
                num: "3",
                title: "Install the snippet and activate",
                body: (
                  <>
                    Paste the <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-900/6 dark:bg-white/10">/switchy.js</code> script tag into your app&apos;s <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-900/6 dark:bg-white/10">&lt;head&gt;</code>. On the first request, {APP_NAME} marks the project as detected so you can click <strong>Activate</strong> in the dashboard.
                  </>
                ),
              },
            ].map((step) => (
              <li
                key={step.num}
                className="flex gap-4 rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-4 sm:p-5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 dark:bg-[#b8d0e8] text-xs font-semibold text-white dark:text-[#0c0f16]">
                  {step.num}
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                    {step.title}
                  </p>
                  <p className="text-sm leading-6 text-slate-600 dark:text-[#a3a3ab]">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <Callout variant="tip" title="Watch the parameter name">
            The script tag uses <code className="font-mono text-xs">?project=...&amp;key=...</code>,
            while the JSON API uses <code className="font-mono text-xs">?projectId=...&amp;key=...</code>.
          </Callout>
        </section>

        {/* 4. Integration */}
        <section className="space-y-6">
          <AnchorHeading id="integration" level={2} onCopyLink={handleCopyLink}>
            Integration
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Pick your stack below. The script tag inlines{" "}
            <code className="rounded bg-slate-900/6 dark:bg-white/10 px-1.5 py-0.5 font-mono text-xs">
              window.__SWITCHY_PRELOAD
            </code>{" "}
            so mode decisions render with zero extra client round-trip.
          </p>

          <CodeTabs tabs={INTEGRATION_TABS} />
        </section>

        {/* 5. Interactive Live Mode & API Preview */}
        <section className="space-y-6">
          <AnchorHeading id="playground" level={2} onCopyLink={handleCopyLink}>
            Live mode preview
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Click a mode to preview the overlay alongside the exact JSON payload returned by{" "}
            <code className="rounded bg-slate-900/6 dark:bg-white/10 px-1.5 py-0.5 font-mono text-xs">
              GET /api/v1/decide
            </code>
            . Toggle localhost simulation to see how dev-site suppression behaves.
          </p>

          <ModeApiPlayground />
        </section>

        {/* 6. All 22 Modes */}
        <section className="space-y-6">
          <div className="space-y-3">
            <AnchorHeading id="modes" level={2} onCopyLink={handleCopyLink}>
              All 22 modes
            </AnchorHeading>
            <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
              Every mode value below matches <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-900/6 dark:bg-white/10">ModeValue</code> in Switchy&apos;s API schema. Filter by category to pick the right state for your workflow.
            </p>
          </div>

          <div className="flex flex-nowrap overflow-x-auto sm:flex-wrap sm:overflow-visible gap-1.5 pb-1 [-webkit-overflow-scrolling:touch]" role="group" aria-label="Filter modes by category">
            {MODE_CATEGORIES.map((cat) => {
              const active = modeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setModeCategory(cat)}
                  className={cn(
                    "shrink-0 min-h-[44px] sm:min-h-[36px] rounded-full border px-3.5 sm:px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap",
                    active
                      ? "border-slate-900 bg-slate-900 text-white dark:border-[#b8d0e8] dark:bg-[#b8d0e8] dark:text-[#0c0f16]"
                      : "border-slate-900/12 dark:border-white/12 bg-white dark:bg-[#161820] text-slate-600 dark:text-[#a3a3ab] hover:text-slate-900 dark:hover:text-white"
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredModes.map((mode) => (
              <div
                key={mode.id}
                className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", mode.dotClass)} />
                    <span className="truncate text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                      {mode.label}
                    </span>
                  </div>
                  <code className="shrink-0 rounded bg-slate-900/6 dark:bg-white/8 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:text-[#c9cad1]">
                    {mode.id}
                  </code>
                </div>
                <p className="text-xs sm:text-sm leading-5 text-slate-600 dark:text-[#a3a3ab]">
                  {mode.description}
                </p>
                <p className="text-xs text-slate-500 dark:text-[#8e9099]">
                  {mode.whenToUse}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Real-Time Updates (SSE) */}
        <section className="space-y-6">
          <AnchorHeading id="real-time" level={2} onCopyLink={handleCopyLink}>
            Real-time updates (SSE)
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            {APP_NAME} provides an opt-in Server-Sent Events (SSE) stream at{" "}
            <code className="rounded bg-slate-900/6 dark:bg-white/10 px-1.5 py-0.5 font-mono text-xs">
              /api/v1/events/[projectId]?key=pk_...
            </code>
            . It uses a Hobby-safe profile with a 25-second heartbeat, graceful 60-second close, and{" "}
            <code className="font-mono text-xs">retry: 60000</code> so it never triggers reconnect storms.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {[
              { name: "connected", desc: "Initial stream confirmation" },
              { name: "mode", desc: "Mode policy changed" },
              { name: "settings", desc: "Visibility config updated" },
              { name: "audit", desc: "New audit entry logged" },
              { name: "end", desc: "Graceful 60s timeout close" },
            ].map((ev) => (
              <div
                key={ev.name}
                className="rounded-lg border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-3"
              >
                <code className="font-mono text-xs font-semibold text-slate-900 dark:text-[#b8d0e8]">
                  {ev.name}
                </code>
                <p className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-[#8e9099]">
                  {ev.desc}
                </p>
              </div>
            ))}
          </div>

          <CodeBlock code={SSE_SNIPPET} filename="realtime-client.ts" language="ts" />

          <Callout variant="info" title="Reconnect replay via Last-Event-ID">
            Pass the <code className="font-mono text-xs">Last-Event-ID</code> header on reconnect and Switchy replays missed <code className="font-mono text-xs">mode</code> and <code className="font-mono text-xs">settings</code> events stored in Redis for up to 300 seconds.
          </Callout>
        </section>

        {/* 8. Presets & Templates */}
        <section className="space-y-6">
          <AnchorHeading id="presets-templates" level={2} onCopyLink={handleCopyLink}>
            Presets &amp; templates
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Separate <strong>what</strong> users see (presets) from <strong>how</strong> the overlay looks (layout templates):
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-5 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                Custom presets
              </h3>
              <p className="text-sm leading-6 text-slate-600 dark:text-[#a3a3ab]">
                Save reusable <code className="font-mono text-xs">name</code>,{" "}
                <code className="font-mono text-xs">message</code>,{" "}
                <code className="font-mono text-xs">buttonText</code>, and{" "}
                <code className="font-mono text-xs">redirectUrl</code> bundles. Your last custom config is also persisted in{" "}
                <code className="font-mono text-xs">customConfig</code> when you switch away and back.
              </p>
            </div>

            <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-5 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                Layout templates
              </h3>
              <p className="text-sm leading-6 text-slate-600 dark:text-[#a3a3ab]">
                Projects use the built-in <strong>glass</strong> overlay by default. Attach custom HTML + CSS templates per project via the dashboard or API; active templates are returned inside{" "}
                <code className="font-mono text-xs">data.template</code>.
              </p>
            </div>
          </div>
        </section>

        {/* 9. Visibility & Security */}
        <section className="space-y-6">
          <AnchorHeading id="visibility-security" level={2} onCopyLink={handleCopyLink}>
            Visibility &amp; security
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Control exactly which environments display an overlay using a three-tier inheritance chain:{" "}
            <strong className="text-slate-900 dark:text-[#f5f5f6]">
              Project settings &gt; User preferences &gt; Defaults
            </strong>
            .
          </p>

          <div className="overflow-x-auto rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820]">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/10 dark:border-white/10 text-xs text-slate-500 dark:text-[#8e9099]">
                  <th className="px-4 py-3 font-medium">Field</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Behavior</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/6 dark:divide-white/6">
                <tr>
                  <td className="px-4 py-3 font-mono text-xs">devOverlayEnabled</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">boolean | null</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-[#a3a3ab]">Shows overlays on localhost by default. Set false to hide on all dev hosts.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-xs">devBlocklist</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">string[] | null</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-[#a3a3ab]">Suppresses overlays on specific dev hosts like <code className="font-mono text-xs">localhost:3000</code>.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-xs">domainAllowlist</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">string[] | null</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-[#a3a3ab]">When non-empty, only listed production domains display overlays.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-xs">domainBlocklist</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">string[] | null</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-[#a3a3ab]">Explicitly excludes listed hosts from ever showing an overlay.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <Callout variant="security" title="Auth before cache">
            Every <code className="font-mono text-xs">/api/v1/decide</code> call validates the{" "}
            <code className="font-mono text-xs">projectId</code> + <code className="font-mono text-xs">pk_</code> key before reading Redis cache. Public keys are scoped to their project and expose only public mode state — never private account data.
          </Callout>
        </section>

        {/* 10. API Reference */}
        <section className="space-y-6">
          <AnchorHeading id="api-reference" level={2} onCopyLink={handleCopyLink}>
            API reference
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Public integration endpoints support CORS (<code className="font-mono text-xs">*</code>) and are safe to call directly from browsers, edge workers, or servers.
          </p>

          <div className="space-y-5">
            <EndpointCard
              method="GET"
              path="/switchy.js"
              summary="Returns the dynamic JavaScript loader with window.__SWITCHY_PRELOAD inlined. Includes the default glass overlay only when the active mode is not live. Fails open to live on any error."
              params={[
                { name: "project", required: true, location: "query", desc: "Your Switchy project ID." },
                { name: "key", required: true, location: "query", desc: "Your project's public key (pk_...)." },
              ]}
            />

            <EndpointCard
              method="GET"
              path="/api/v1/decide"
              summary="Returns the active mode decision, visibility rules, and optional custom template JSON. Enforces 60 req/min/IP/project rate limiting with X-RateLimit-Remaining."
              params={[
                { name: "projectId", required: true, location: "query", desc: "Your Switchy project ID." },
                { name: "key", required: true, location: "query", desc: "Your project's public key (pk_...)." },
              ]}
              response={`{
  "status": "ok",
  "data": {
    "mode": "maintenance",
    "message": "We are upgrading our servers. Back soon.",
    "buttonText": "Check status",
    "redirect": "https://status.example.com",
    "timestamp": 1735275600000,
    "visibility": {
      "devOverlayEnabled": true,
      "devBlocklist": [],
      "domainAllowlist": [],
      "domainBlocklist": []
    }
  }
}`}
            />

            <EndpointCard
              method="GET"
              path="/api/v1/events/[projectId]"
              summary="Opens a Hobby-safe Server-Sent Events stream (maxDuration 60s, heartbeat every 25s, retry: 60000). Supports Last-Event-ID replay from Redis."
              params={[
                { name: "projectId", required: true, location: "path", desc: "Your Switchy project ID." },
                { name: "key", required: true, location: "query", desc: "Your project's public key (pk_...)." },
                { name: "Last-Event-ID", location: "header", desc: "Optional event version for catch-up replay." },
              ]}
            />
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-[#f5f5f6]">
              Dashboard management routes (authenticated)
            </h3>
            <p className="text-sm text-slate-600 dark:text-[#a3a3ab]">
              Used internally by the Switchy dashboard with the 5-day <code className="font-mono text-xs">__session</code> cookie:
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820]">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-900/10 dark:border-white/10 text-xs text-slate-500 dark:text-[#8e9099]">
                    <th className="px-4 py-2.5 font-medium">Method</th>
                    <th className="px-4 py-2.5 font-medium">Endpoint</th>
                    <th className="px-4 py-2.5 font-medium">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/6 dark:divide-white/6">
                  {MANAGEMENT_API_ROUTES.map((route) => (
                    <tr key={route.path}>
                      <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-slate-700 dark:text-[#b8d0e8] whitespace-nowrap">
                        {route.method}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-900 dark:text-[#f5f5f6] whitespace-nowrap">
                        {route.path}
                      </td>
                      <td className="px-4 py-2.5 text-xs sm:text-sm text-slate-600 dark:text-[#a3a3ab]">
                        {route.purpose}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 11. Limits & Caching */}
        <section className="space-y-6">
          <AnchorHeading id="limits-caching" level={2} onCopyLink={handleCopyLink}>
            Limits &amp; caching
          </AnchorHeading>
          <p className="text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Exact runtime limits and TTL values configured in <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-900/6 dark:bg-white/10">src/config/constants.ts</code> and route headers:
          </p>

          <div className="overflow-x-auto rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820]">
            <table className="w-full min-w-[500px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/10 dark:border-white/10 text-xs text-slate-500 dark:text-[#8e9099]">
                  <th className="px-4 py-3 font-medium">Setting</th>
                  <th className="px-4 py-3 font-medium">Value</th>
                  <th className="px-4 py-3 font-medium">Scope</th>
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

        {/* 12. Troubleshooting */}
        <section className="space-y-6">
          <AnchorHeading id="troubleshooting" level={2} onCopyLink={handleCopyLink}>
            Troubleshooting
          </AnchorHeading>

          <div className="space-y-2.5">
            {TROUBLESHOOTING_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-4 sm:px-5 py-3 text-left text-sm font-semibold text-slate-900 dark:text-[#f5f5f6] cursor-pointer hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-slate-900/8 dark:border-white/8 px-4 sm:px-5 py-3.5 text-sm leading-6 text-slate-600 dark:text-[#a3a3ab]">
                          {item.a}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Deep Guide Links */}
        <footer className="border-t border-slate-900/10 dark:border-white/10 pt-8 space-y-4">
          <p className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
            Continue with deep guides
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { href: "/docs/feature-flags", title: "Feature flags guide", desc: "Mode-based toggles & rollouts" },
              { href: "/docs/mode-switching", title: "Mode switching guide", desc: "Patterns for all 22 modes" },
              { href: "/docs/architecture", title: "Architecture deep dive", desc: "Edge, Redis, Firestore & SSE" },
            ].map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="group flex flex-col justify-between rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-4 transition-colors hover:border-slate-900/25 dark:hover:border-[#b8d0e8]/40"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6] group-hover:underline underline-offset-4">
                    {guide.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-[#8e9099]">
                    {guide.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </footer>
      </article>
    </DocsShell>
  );
}
