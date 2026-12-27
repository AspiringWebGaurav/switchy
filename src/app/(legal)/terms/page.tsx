import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Clear, plain-English rules for using the Switchy dashboard, API, and embed script.",
  alternates: {
    canonical: "/terms",
  },
};

const SECTIONS = [
  {
    title: "1. Agreeing to These Terms",
    body: (
      <p>
        By visiting Switchy, signing in to the dashboard, or calling our API and
        embed script (the &quot;Service&quot;), you agree to follow these Terms.
        If you do not agree, please do not use Switchy.
      </p>
    ),
  },
  {
    title: "2. What Switchy Does",
    body: (
      <p>
        Switchy lets you control the live state of your website or app in real
        time. From one dashboard, you can flip a project between{" "}
        <code className="font-mono text-[0.9em]">live</code>,{" "}
        <code className="font-mono text-[0.9em]">maintenance</code>,{" "}
        <code className="font-mono text-[0.9em]">incident</code>, and other
        modes, show custom messages or overlays, and manage API keys and
        templates — without redeploying your code.
      </p>
    ),
  },
  {
    title: "3. Your Account and Keys",
    body: (
      <div className="space-y-3">
        <p>When you create an account on Switchy:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            You are responsible for keeping your account login and project keys
            safe.
          </li>
          <li>
            Public keys (<code className="font-mono text-[0.9em]">pk_...</code>)
            are meant for frontend use inside your site and only return public
            mode info.
          </li>
          <li>
            Never share admin credentials, service accounts, or private backup
            keys. Switchy will never ask for your password.
          </li>
          <li>
            Let us know or rotate your keys right away if you notice suspicious
            activity on a project.
          </li>
        </ul>
      </div>
    ),
  },
  {
    title: "4. Fair Use and API Limits",
    body: (
      <div className="space-y-3">
        <p>
          We want Switchy to stay fast and fair for everyone. While using the
          Service, please do not:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Try to bypass rate limits, cache rules, or quota checks. (Decision
            requests are rate-limited per IP and project.)
          </li>
          <li>
            Send spam, abusive traffic, or deliberately broken requests to our
            API.
          </li>
          <li>Scrape, copy, or overload the dashboard using bots.</li>
          <li>
            Use Switchy to spread malware, phishing screens, illegal content, or
            deceptive redirects.
          </li>
        </ul>
        <p>
          If a key or project breaks these rules, we may pause or disable it to
          protect other users.
        </p>
      </div>
    ),
  },
  {
    title: "5. Your Content Stays Yours",
    body: (
      <p>
        Any project names, custom messages, button labels, redirect links,
        presets, and HTML/CSS templates you create belong to you. By saving them
        in Switchy, you simply give us permission to store and serve them back
        to your apps when they request your project&apos;s mode.
      </p>
    ),
  },
  {
    title: "6. Uptime and Safety Fallbacks",
    body: (
      <p>
        We use caching and resilient fallbacks to keep responses fast and
        reliable. Even so, Switchy is provided on an &quot;AS IS&quot; and
        &quot;AS AVAILABLE&quot; basis. We do not guarantee zero downtime unless
        you have a separate written agreement with us. Because Switchy is
        designed to{" "}
        <strong className="legal-heading font-semibold">fail open</strong>, our
        script defaults back to{" "}
        <code className="font-mono text-[0.9em]">live</code> mode if a network
        issue occurs so your site stays usable.
      </p>
    ),
  },
  {
    title: "7. Free Plans and Future Changes",
    body: (
      <p>
        Switchy may add, update, or remove features over time to improve speed,
        security, or ease of use. If we ever introduce paid plans or change
        usage limits on an existing plan, we will share clear notice before the
        change takes effect.
      </p>
    ),
  },
  {
    title: "8. Closing or Pausing an Account",
    body: (
      <p>
        You can stop using Switchy and delete your projects anytime. We may also
        suspend or close accounts that seriously break these Terms, harm other
        users, or put the platform at risk.
      </p>
    ),
  },
  {
    title: "9. Limits on Responsibility",
    body: (
      <p>
        To the fullest extent allowed by law, Switchy is not responsible for
        indirect losses — such as lost revenue, lost data, or downtime in your
        own app — caused by using or not being able to use the Service. You are
        responsible for testing your integration and keeping backups of any
        custom templates or messages you care about.
      </p>
    ),
  },
  {
    title: "10. Updates & Related Pages",
    body: (
      <p>
        We may update these Terms from time to time and will post the new date
        at the top of this page. Continuing to use Switchy after an update means
        you accept the updated Terms. See also our{" "}
        <Link
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="legal-heading underline underline-offset-4"
        >
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link
          href="/license"
          target="_blank"
          rel="noopener noreferrer"
          className="legal-heading underline underline-offset-4"
        >
          License &amp; EULA
        </Link>
        .
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <>
      <header className="text-center mb-10 sm:mb-14 space-y-4">
        <p className="legal-muted text-[13px] font-medium">
          Updated: December {new Date().getFullYear()}
        </p>
        <h1 className="legal-heading text-[36px] sm:text-[52px] font-semibold tracking-[-0.03em] leading-[1.08]">
          Terms of Service
        </h1>
        <p className="legal-muted mx-auto max-w-[58ch] text-[15.5px] sm:text-[16px] leading-[1.7]">
          Simple, straightforward rules for using the Switchy dashboard,
          mode-switching controls, APIs, and embed script.
        </p>
      </header>

      <div className="legal-code rounded-2xl border px-5 py-4 sm:px-6 sm:py-5 mb-10 sm:mb-12 text-[14.5px] leading-[1.65]">
        <strong className="legal-heading font-semibold">Short version:</strong>{" "}
        <span className="legal-muted">
          Use Switchy fairly, protect your keys, and don&apos;t abuse the API.
          Your messages and templates belong to you. If something breaks, our
          script fails open to <code className="font-mono text-[0.9em]">live</code>{" "}
          mode to keep your site online.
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
