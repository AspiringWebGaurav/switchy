import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "License & EULA",
  description:
    "Plain-English software license explaining what you can and cannot do with Switchy.",
  alternates: {
    canonical: "/license",
  },
};

const SECTIONS = [
  {
    title: "1. What You Are Allowed to Do",
    body: (
      <p>
        Switchy gives you a limited, non-exclusive, revocable permission to sign
        in to the dashboard, call the API, and embed the{" "}
        <code className="font-mono text-[0.9em]">switchy.js</code> loader in
        your own websites, apps, or company projects — as long as you follow
        this license and our Terms of Service.
      </p>
    ),
  },
  {
    title: "2. Who Owns What",
    body: (
      <div className="space-y-3">
        <p>Ownership is kept very simple:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="legal-heading font-semibold">
              Switchy owns the platform:
            </strong>{" "}
            Our backend engine, dashboard design, branding, algorithms, API
            design, and platform code belong exclusively to Switchy.
          </li>
          <li>
            <strong className="legal-heading font-semibold">
              You own your data:
            </strong>{" "}
            Your project names, mode settings, custom messages, saved presets,
            and custom HTML/CSS overlay templates belong 100% to you.
          </li>
        </ul>
      </div>
    ),
  },
  {
    title: "3. What You Cannot Do",
    body: (
      <div className="space-y-3">
        <p>To protect Switchy and other users, you may not:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Copy, reverse engineer, decompile, or try to extract the source code
            behind our platform or API.
          </li>
          <li>
            Resell, rent, or hand out your Switchy dashboard account as a paid
            service to outside parties.
          </li>
          <li>
            Use Switchy&apos;s interface, code, or API behavior to build a
            competing clone service.
          </li>
          <li>
            Run security scans, load tests, or penetration tests against our
            servers without written permission first.
          </li>
        </ul>
      </div>
    ),
  },
  {
    title: "4. Hosted Service (Not Open Source)",
    body: (
      <p>
        Switchy is a managed, cloud-hosted product. This license gives you
        access to use the service — it does not give you ownership of the
        backend software or a right to receive its private source code.
      </p>
    ),
  },
  {
    title: "5. Embedding the Switchy Script",
    body: (
      <p>
        You are welcome to load{" "}
        <code className="font-mono text-[0.9em]">/switchy.js</code> directly on
        any website or app you own or manage (HTML, Next.js, React, Vue, Vite,
        and more) using your valid Project ID and public key (
        <code className="font-mono text-[0.9em]">pk_...</code>). Please load it
        from your authorized Switchy host rather than stripping credits or
        tampering with the script to bypass security checks.
      </p>
    ),
  },
  {
    title: "6. Third-Party Libraries",
    body: (
      <p>
        Switchy uses open-source libraries under their own licenses (such as MIT
        or Apache 2.0) to power parts of the web app. Those open-source licenses
        apply only to those specific libraries — the Switchy service as a whole
        remains proprietary.
      </p>
    ),
  },
  {
    title: "7. No Warranty & Liability Limits",
    body: (
      <p>
        Switchy is provided &quot;AS IS&quot; without extra warranties. To the
        fullest extent allowed by law, Switchy will not be liable for indirect,
        incidental, or special damages — including lost profits, business
        interruption, or app downtime — connected to your use of (or inability
        to use) the Service.
      </p>
    ),
  },
  {
    title: "8. Ending This License",
    body: (
      <p>
        This license stays active as long as you have an account in good
        standing. If you seriously break these rules, we may suspend or end your
        access. You can also stop using Switchy anytime by removing the embed
        script from your site and deleting your projects.
      </p>
    ),
  },
  {
    title: "9. Updates & Related Documents",
    body: (
      <p>
        We may revise this license as Switchy grows and will update the date
        above when we do. For more details, read our{" "}
        <Link
          href="/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="legal-heading underline underline-offset-4"
        >
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link
          href="/how-it-works"
          target="_blank"
          rel="noopener noreferrer"
          className="legal-heading underline underline-offset-4"
        >
          How It Works
        </Link>
        .
      </p>
    ),
  },
];

export default function LicensePage() {
  return (
    <>
      <header className="text-center mb-10 sm:mb-14 space-y-4">
        <p className="legal-muted text-[13px] font-medium">
          Updated: December {new Date().getFullYear()}
        </p>
        <h1 className="legal-heading text-[36px] sm:text-[52px] font-semibold tracking-[-0.03em] leading-[1.08]">
          License &amp; EULA
        </h1>
        <p className="legal-muted mx-auto max-w-[58ch] text-[15.5px] sm:text-[16px] leading-[1.7]">
          A plain-English summary of who owns what, how you can embed Switchy,
          and what is not allowed.
        </p>
      </header>

      <div className="legal-code rounded-2xl border px-5 py-4 sm:px-6 sm:py-5 mb-10 sm:mb-12 text-[14.5px] leading-[1.65]">
        <strong className="legal-heading font-semibold">Short version:</strong>{" "}
        <span className="legal-muted">
          You can freely use Switchy in your websites and apps. You own your
          projects, messages, and templates. We own the Switchy platform code —
          so please don&apos;t copy, resell, or reverse engineer it.
        </span>
      </div>

      <div className="legal-divider space-y-9 sm:space-y-10 pt-9 sm:pt-10">
        {SECTIONS.map((section) => (
          <section key={section.title} className="space-y-3">
            <h2 className="legal-heading text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] leading-snug">
              {section.title}
            </h2>
            <div className="legal-muted text-[15.5px] leading-[1.75]">
              {section.body}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
