import { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "A simple, step-by-step look at how Switchy controls your website or app in real time.",
  alternates: {
    canonical: "/how-it-works",
  },
};

const COMPARISON = [
  {
    task: "Put site in maintenance mode",
    without: "Edit code, commit, push, wait for deploy",
    with: "Click Maintenance in dashboard (instant)",
  },
  {
    task: "Show an urgent outage notice",
    without: "Hotfix deploy or DNS change",
    with: "Flip to Outage or Incident in seconds",
  },
  {
    task: "Switch back to live",
    without: "Revert commit and redeploy again",
    with: "Click Live — zero waiting",
  },
  {
    task: "If the control service is unreachable",
    without: "Risk showing a broken screen",
    with: "Fails open to Live automatically",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <header className="text-center mb-10 sm:mb-14 space-y-4">
        <p className="legal-muted text-[13px] font-medium">
          Simple Walkthrough
        </p>
        <h1 className="legal-heading text-[36px] sm:text-[52px] font-semibold tracking-[-0.03em] leading-[1.08]">
          How Switchy Works
        </h1>
        <p className="legal-muted mx-auto max-w-[58ch] text-[15.5px] sm:text-[16px] leading-[1.7]">
          Think of Switchy like a remote light switch for your website or app.
          Add one tiny script once, and change what visitors see anytime — no
          code edits or redeploys needed.
        </p>
      </header>

      <div className="legal-code rounded-2xl border px-5 py-4 sm:px-6 sm:py-5 mb-10 sm:mb-12 text-[14.5px] leading-[1.65]">
        <strong className="legal-heading font-semibold">Short version:</strong>{" "}
        <span className="legal-muted">
          1. Add our snippet once → 2. Pick a mode in the dashboard → 3. Your
          website updates right away, safely and fast.
        </span>
      </div>

      <div className="legal-divider space-y-9 sm:space-y-10 pt-9 sm:pt-10">
        <section className="space-y-3">
          <h2 className="legal-heading text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] leading-snug">
            1. Add One Line to Your Website
          </h2>
          <div className="legal-muted text-[15.5px] leading-[1.75] space-y-4">
            <p>
              Paste the Switchy script into your site&apos;s{" "}
              <code className="font-mono text-[0.9em]">&lt;head&gt;</code> tag.
              It works with plain HTML, Next.js, React, Vite, Vue, and almost
              any other web setup. You can also call the JSON API directly if
              you prefer your own UI.
            </p>
            <div className="legal-code rounded-xl border px-4 py-3 font-mono text-[13px] overflow-x-auto">
              {`<script src="/switchy.js?project=your-project-id&key=pk_..." defer></script>`}
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="legal-heading text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] leading-snug">
            2. Pick a Mode in the Dashboard
          </h2>
          <p className="legal-muted text-[15.5px] leading-[1.75]">
            Open your project in Switchy and choose from 22 ready-to-use modes —
            like <strong className="legal-heading font-medium">Live</strong>,{" "}
            <strong className="legal-heading font-medium">Maintenance</strong>,{" "}
            <strong className="legal-heading font-medium">Coming Soon</strong>,{" "}
            <strong className="legal-heading font-medium">Incident</strong>, or{" "}
            <strong className="legal-heading font-medium">Custom</strong>. You
            can write a clear message, add a button link, or save your favorite
            designs as presets and templates.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="legal-heading text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] leading-snug">
            3. Fast Delivery With Caching
          </h2>
          <p className="legal-muted text-[15.5px] leading-[1.75]">
            When you click Save, Switchy updates the database and refreshes its
            fast cache right away. Visitors get the latest answer from cache in
            milliseconds instead of hammering your database. That keeps your
            site snappy and keeps hosting costs low (even on free/hobby plans).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="legal-heading text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] leading-snug">
            4. Safe If Anything Goes Wrong
          </h2>
          <p className="legal-muted text-[15.5px] leading-[1.75]">
            Switchy is built to{" "}
            <strong className="legal-heading font-semibold">fail open</strong>.
            If there is ever a timeout, bad connection, or error, the loader
            automatically falls back to{" "}
            <code className="font-mono text-[0.9em]">live</code> mode so your
            users never get accidentally locked out of your site.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="legal-heading text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] leading-snug">
            5. Without Switchy vs. With Switchy
          </h2>
          <div className="legal-code overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[460px] text-left text-[14px]">
              <thead>
                <tr className="border-b border-current/10">
                  <th className="legal-heading px-4 py-3 font-semibold">Task</th>
                  <th className="legal-heading px-4 py-3 font-semibold">
                    Without Switchy
                  </th>
                  <th className="legal-heading px-4 py-3 font-semibold">
                    With Switchy
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-current/10">
                {COMPARISON.map((row) => (
                  <tr key={row.task}>
                    <td className="legal-heading px-4 py-3 font-medium">
                      {row.task}
                    </td>
                    <td className="legal-muted px-4 py-3">{row.without}</td>
                    <td className="legal-muted px-4 py-3">{row.with}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="legal-heading text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] leading-snug">
            6. Ready to Try It?
          </h2>
          <p className="legal-muted text-[15.5px] leading-[1.75]">
            Open your dashboard to create a project in seconds, or explore the
            full step-by-step guides in our Docs.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/dashboard"
              className="legal-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors"
            >
              Open Dashboard
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="legal-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors"
            >
              Read Simple Docs
            </Link>
            <Link
              href="/docs/architecture"
              target="_blank"
              rel="noopener noreferrer"
              className="legal-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors"
            >
              See Architecture
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
