import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Plain-English guide to how Switchy collects, uses, protects, and deletes your data.",
  alternates: {
    canonical: "/privacy",
  },
};

const SECTIONS = [
  {
    title: "1. What This Policy Covers",
    body: (
      <p>
        This policy explains what information Switchy collects when you visit
        our website, sign in to the dashboard, or call our API — and how we keep
        it safe. We wrote it in simple, everyday language so you always know
        what is happening with your data.
      </p>
    ),
  },
  {
    title: "2. What Information We Collect",
    body: (
      <div className="space-y-3">
        <p>We only collect what we actually need to run Switchy:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="legal-heading font-semibold">
              Your Account Info:
            </strong>{" "}
            Your name, email address, and profile photo when you sign in with
            Google. We never see or store your Google password.
          </li>
          <li>
            <strong className="legal-heading font-semibold">
              Your Project Settings:
            </strong>{" "}
            Project names, public keys, active mode (like{" "}
            <code className="font-mono text-[0.9em]">live</code> or{" "}
            <code className="font-mono text-[0.9em]">maintenance</code>), custom
            messages, button text, redirect links, presets, and templates you
            save.
          </li>
          <li>
            <strong className="legal-heading font-semibold">
              Basic Health &amp; Safety Logs:
            </strong>{" "}
            Things like request counts, response times, error status, and IP
            address. We use these only to stop spam/abuse, enforce rate limits,
            and keep the service fast.
          </li>
          <li>
            <strong className="legal-heading font-semibold">
              Audit History:
            </strong>{" "}
            A record of who switched a mode or changed a setting inside your
            project, so you can always see what changed and when.
          </li>
        </ul>
      </div>
    ),
  },
  {
    title: "3. What We Do NOT Collect or Do",
    body: (
      <ul className="list-disc pl-5 space-y-2">
        <li>We do not sell, rent, or trade your personal or project data.</li>
        <li>We do not run third-party ads or ad-tracking scripts.</li>
        <li>
          We do not track what your website visitors click or read after they
          load the Switchy script.
        </li>
        <li>
          We do not store credit card numbers on Switchy servers if paid plans
          are introduced.
        </li>
      </ul>
    ),
  },
  {
    title: "4. How We Use Your Data",
    body: (
      <div className="space-y-3">
        <p>We use your information only to:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Sign you in securely and remember your session.</li>
          <li>
            Return the right mode and message when your website calls{" "}
            <code className="font-mono text-[0.9em]">/switchy.js</code> or{" "}
            <code className="font-mono text-[0.9em]">/api/v1/decide</code>.
          </li>
          <li>
            Protect the service from abuse, overuse, or broken requests.
          </li>
          <li>
            Fix bugs, monitor uptime, and send important service notices when
            needed.
          </li>
        </ul>
      </div>
    ),
  },
  {
    title: "5. Cookies and Browser Storage",
    body: (
      <div className="space-y-3">
        <p>We keep browser storage minimal:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="legal-heading font-semibold">
              Login Cookie (<code className="font-mono text-[0.9em]">__session</code>):
            </strong>{" "}
            A strictly necessary, HTTP-only cookie that keeps you signed in to
            the dashboard (up to 5 days).
          </li>
          <li>
            <strong className="legal-heading font-semibold">
              Local Preferences:
            </strong>{" "}
            Small browser values for things like light/dark theme and fast UI
            loading.
          </li>
        </ul>
        <p>We do not use marketing cookies or cross-site tracking cookies.</p>
      </div>
    ),
  },
  {
    title: "6. Trusted Services We Rely On",
    body: (
      <div className="space-y-3">
        <p>
          To run fast and reliably around the world, Switchy uses a small set of
          well-known cloud providers:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="legal-heading font-semibold">
              Google Firebase (Auth &amp; Firestore):
            </strong>{" "}
            Handles secure sign-in and stores your projects, modes, and audit
            logs.
          </li>
          <li>
            <strong className="legal-heading font-semibold">
              Upstash Redis:
            </strong>{" "}
            Caches recent mode decisions and temporary rate-limit counters so
            responses stay fast.
          </li>
          <li>
            <strong className="legal-heading font-semibold">
              Vercel / Edge Hosting:
            </strong>{" "}
            Serves the website, API endpoints, and the{" "}
            <code className="font-mono text-[0.9em]">switchy.js</code> loader.
          </li>
        </ul>
      </div>
    ),
  },
  {
    title: "7. How Long We Keep Your Data",
    body: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong className="legal-heading font-semibold">
            Projects &amp; Settings:
          </strong>{" "}
          Kept until you delete them from your dashboard.
        </li>
        <li>
          <strong className="legal-heading font-semibold">
            Cache &amp; Rate-Limit Counters:
          </strong>{" "}
          Stored temporarily in Redis and automatically expire within seconds to
          minutes.
        </li>
        <li>
          <strong className="legal-heading font-semibold">
            Login Session:
          </strong>{" "}
          Expires automatically after 5 days or right away when you sign out.
        </li>
      </ul>
    ),
  },
  {
    title: "8. How We Keep Your Data Safe",
    body: (
      <p>
        All traffic between your browser, your apps, and Switchy is protected
        with HTTPS/TLS encryption. Login cookies are HTTP-only so page scripts
        cannot read them. Optional project backups can be encrypted with
        AES-256-GCM and checked with SHA-256 integrity hashes. No online system
        is 100% risk-free, so if you think a key leaked, rotate or replace it
        from the dashboard right away.
      </p>
    ),
  },
  {
    title: "9. Your Rights and Choices",
    body: (
      <div className="space-y-3">
        <p>You stay in control of your data. You can:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>View and update your account preferences and project settings.</li>
          <li>Download a backup of your project configuration anytime.</li>
          <li>Delete individual templates, presets, or entire projects.</li>
          <li>Sign out anytime to clear your active session cookie.</li>
          <li>
            Contact us if you need a full copy of your data or want your account
            removed completely.
          </li>
        </ul>
      </div>
    ),
  },
  {
    title: "10. Updates & Questions",
    body: (
      <p>
        If we update this policy in an important way, we will update the date at
        the top of this page. For quick help or questions about how Switchy
        works, check our{" "}
        <Link
          href="/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="legal-heading underline underline-offset-4"
        >
          Documentation
        </Link>{" "}
        or{" "}
        <Link
          href="/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="legal-heading underline underline-offset-4"
        >
          Terms of Service
        </Link>
        .
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <>
      <header className="text-center mb-10 sm:mb-14 space-y-4">
        <p className="legal-muted text-[13px] font-medium">
          Updated: December {new Date().getFullYear()}
        </p>
        <h1 className="legal-heading text-[36px] sm:text-[52px] font-semibold tracking-[-0.03em] leading-[1.08]">
          Privacy Policy
        </h1>
        <p className="legal-muted mx-auto max-w-[58ch] text-[15.5px] sm:text-[16px] leading-[1.7]">
          A clear, plain-English explanation of what data Switchy collects, why
          we need it, and how you stay in control.
        </p>
      </header>

      <div className="legal-code rounded-2xl border px-5 py-4 sm:px-6 sm:py-5 mb-10 sm:mb-12 text-[14.5px] leading-[1.65]">
        <strong className="legal-heading font-semibold">Short version:</strong>{" "}
        <span className="legal-muted">
          We only collect what is needed to run Switchy (your login, projects,
          and basic safety logs). We never sell your data, never run ads, and
          you can export or delete your project data anytime.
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
