import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/config/seo";
import { DocsShell } from "@/features/docs/components/docs-shell";
import { AnchorHeading, Callout } from "@/features/docs/components/docs-primitives";
import { DOCS_MODES, type TocItem } from "@/features/docs/data/docs-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mode Switching",
  description: `Simple guide to all 22 modes in ${SITE_NAME} and when to pick each one.`,
  alternates: {
    canonical: `${SITE_URL}/docs/mode-switching`,
  },
};

const TOC: TocItem[] = [
  { id: "overview", label: "Overview", level: 2 },
  { id: "catalog", label: "All 22 modes", level: 2 },
  { id: "switching-workflow", label: "How to switch modes", level: 2 },
  { id: "custom-presets", label: "Presets & templates", level: 2 },
  { id: "safety-rules", label: "Visibility & safety rules", level: 2 },
];

const CATEGORY_DESCRIPTIONS: Record<
  "Core" | "Status" | "Away" | "Work" | "Incident" | "Business",
  string
> = {
  Core: "The everyday modes you will use most often.",
  Status: "Quick labels for offline or preview builds.",
  Away: "Friendly notices when you or your team step away.",
  Work: "Let people know you are building, moving, or launching.",
  Incident: "Clear alerts when something breaks or slows down.",
  Business: "Storefront, schedule, and product-stage screens.",
};

export default function DocsModeSwitchingPage() {
  const categories = [
    "Core",
    "Status",
    "Away",
    "Work",
    "Incident",
    "Business",
  ] as const;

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
              Mode switching
            </span>
          </nav>

          <AnchorHeading id="overview" level={1}>
            Mode Switching Guide
          </AnchorHeading>
          <p className="text-base sm:text-lg leading-7 text-slate-600 dark:text-[#b4b7c2]">
            {SITE_NAME} comes with 22 ready-to-use modes written in plain
            language. Rule of thumb: keep your app on{" "}
            <strong className="text-slate-900 dark:text-[#f5f5f6]">Live</strong>{" "}
            normally, and pick whichever mode best explains what visitors should
            know right now.
          </p>
        </div>

        <section className="space-y-8">
          <AnchorHeading id="catalog" level={2}>
            All 22 modes
          </AnchorHeading>

          {categories.map((cat) => (
            <div key={cat} className="space-y-3">
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                  {cat}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-[#8e9099]">
                  {CATEGORY_DESCRIPTIONS[cat]}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DOCS_MODES.filter((m) => m.category === cat).map((mode) => (
                  <div
                    key={mode.id}
                    className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white dark:bg-[#161820] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                        <span
                          className={cn(
                            "h-2.5 w-2.5 rounded-full",
                            mode.dotClass
                          )}
                        />
                        {mode.label}
                      </span>
                      <code className="rounded bg-slate-900/6 dark:bg-white/8 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:text-[#c9cad1]">
                        {mode.id}
                      </code>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-[#a3a3ab] leading-5">
                      {mode.description}
                    </p>
                    <p className="text-[11.5px] text-slate-500 dark:text-[#8e9099] leading-5">
                      <strong className="font-medium text-slate-700 dark:text-[#c9cad1]">
                        Best for:
                      </strong>{" "}
                      {mode.whenToUse}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="space-y-4">
          <AnchorHeading id="switching-workflow" level={2}>
            How to switch modes
          </AnchorHeading>
          <ol className="space-y-2.5 text-sm sm:text-base leading-7 text-slate-600 dark:text-[#a3a3ab] list-decimal pl-5">
            <li>Open your project inside the {SITE_NAME} dashboard.</li>
            <li>Go to the <strong className="text-slate-900 dark:text-[#f5f5f6]">Modes</strong> tab and click the mode you want.</li>
            <li>
              Update the short message, optional button text, and optional link
              so visitors know what to do next.
            </li>
            <li>
              Click <strong className="text-slate-900 dark:text-[#f5f5f6]">Save</strong>.{" "}
              {SITE_NAME} clears the cache and pushes the update to connected
              live tabs right away.
            </li>
            <li>
              When you are finished, simply switch back to{" "}
              <code className="font-mono text-xs">live</code>.
            </li>
          </ol>
        </section>

        <section className="space-y-4">
          <AnchorHeading id="custom-presets" level={2}>
            Presets &amp; templates
          </AnchorHeading>
          <p className="text-sm sm:text-base leading-7 text-slate-600 dark:text-[#a3a3ab]">
            Do you use the same maintenance notice or holiday banner every
            month? Save it as a <strong className="text-slate-900 dark:text-[#f5f5f6]">Preset</strong>{" "}
            so you can apply it in one click next time. Want your own design
            instead of the built-in glass overlay? Save custom HTML/CSS inside
            the <strong className="text-slate-900 dark:text-[#f5f5f6]">Templates</strong>{" "}
            tab.
          </p>
          <Callout variant="tip" title="Your custom text is remembered">
            If you switch from <code className="font-mono text-xs">custom</code>{" "}
            to another mode and come back later, Switchy automatically brings
            back your saved custom message, button text, and link.
          </Callout>
        </section>

        <section className="space-y-4">
          <AnchorHeading id="safety-rules" level={2}>
            Visibility &amp; safety rules
          </AnchorHeading>
          <ul className="space-y-2.5 text-sm sm:text-base leading-7 text-slate-600 dark:text-[#a3a3ab] list-disc pl-5">
            <li>
              <strong className="text-slate-900 dark:text-[#f5f5f6]">
                Dev-site toggle:
              </strong>{" "}
              hide overlays on <code className="font-mono text-xs">localhost</code>{" "}
              so you can keep building even while production is in maintenance
              mode.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-[#f5f5f6]">
                Domain allowlist / blocklist:
              </strong>{" "}
              choose exactly which domains should show or skip overlays.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-[#f5f5f6]">
                Project overrides user defaults:
              </strong>{" "}
              rules set inside a specific project always win over your global
              account defaults.
            </li>
          </ul>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/10 dark:border-white/10 pt-8">
          <Link
            href="/docs/feature-flags"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm text-slate-600 dark:text-[#a3a3ab] hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Feature flags
          </Link>
          <Link
            href="/docs/architecture"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-slate-900 dark:text-[#b8d0e8] hover:underline underline-offset-4"
          >
            Architecture deep dive
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </DocsShell>
  );
}
