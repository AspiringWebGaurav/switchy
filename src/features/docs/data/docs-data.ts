import type { ModeValue } from "@/types/policy";
import type { FrameworkId } from "@/config/frameworks";
import { APP_NAME, CACHE_TTL, EVENT_STORE_TTL, BLOCKED_CACHE_TTL, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW } from "@/config/constants";

export interface DocsNavItem {
  id: string;
  label: string;
  href: string;
  /** Present for in-page anchor items on the current route */
  anchorId?: string;
  badge?: string;
}

export interface DocsNavGroup {
  title: string;
  items: DocsNavItem[];
}

export interface TocItem {
  id: string;
  label: string;
  level: 2 | 3;
}

export interface DocsModeEntry {
  id: ModeValue;
  label: string;
  category: "Core" | "Status" | "Away" | "Work" | "Incident" | "Business";
  dotClass: string;
  badgeClass: string;
  description: string;
  whenToUse: string;
  sampleMessage: string;
  sampleButton: string | null;
  sampleRedirect: string | null;
}

export interface SearchEntry {
  id: string;
  title: string;
  description: string;
  category: "Section" | "Guide" | "Mode" | "API" | "Limit";
  href: string;
  keywords?: string;
}

export const DOCS_SIDEBAR_GROUPS: DocsNavGroup[] = [
  {
    title: "Overview",
    items: [
      { id: "what-is-switchy", label: `What is ${APP_NAME}`, href: "/docs#what-is-switchy", anchorId: "what-is-switchy" },
      { id: "how-it-works", label: "How it works", href: "/docs#how-it-works", anchorId: "how-it-works" },
      { id: "quickstart", label: "Quickstart", href: "/docs#quickstart", anchorId: "quickstart", badge: "2 min" },
    ],
  },
  {
    title: "Integration",
    items: [
      { id: "integration", label: "Install SDK / API", href: "/docs#integration", anchorId: "integration" },
      { id: "playground", label: "Live mode preview", href: "/docs#playground", anchorId: "playground" },
      { id: "real-time", label: "Real-time updates (SSE)", href: "/docs#real-time", anchorId: "real-time" },
    ],
  },
  {
    title: "Core concepts",
    items: [
      { id: "modes", label: "All 22 modes", href: "/docs#modes", anchorId: "modes", badge: "22" },
      { id: "presets-templates", label: "Presets & templates", href: "/docs#presets-templates", anchorId: "presets-templates" },
      { id: "visibility-security", label: "Visibility & security", href: "/docs#visibility-security", anchorId: "visibility-security" },
    ],
  },
  {
    title: "Reference",
    items: [
      { id: "api-reference", label: "API reference", href: "/docs#api-reference", anchorId: "api-reference" },
      { id: "limits-caching", label: "Limits & caching", href: "/docs#limits-caching", anchorId: "limits-caching" },
      { id: "troubleshooting", label: "Troubleshooting", href: "/docs#troubleshooting", anchorId: "troubleshooting" },
    ],
  },
  {
    title: "Deep guides",
    items: [
      { id: "guide-feature-flags", label: "Feature flags guide", href: "/docs/feature-flags" },
      { id: "guide-mode-switching", label: "Mode switching guide", href: "/docs/mode-switching" },
      { id: "guide-architecture", label: "Architecture deep dive", href: "/docs/architecture" },
    ],
  },
];

export const DOCS_HOME_TOC: TocItem[] = [
  { id: "what-is-switchy", label: `What is ${APP_NAME}`, level: 2 },
  { id: "how-it-works", label: "How it works", level: 2 },
  { id: "quickstart", label: "Quickstart", level: 2 },
  { id: "integration", label: "Integration", level: 2 },
  { id: "playground", label: "Live mode preview", level: 2 },
  { id: "modes", label: "All 22 modes", level: 2 },
  { id: "real-time", label: "Real-time updates (SSE)", level: 2 },
  { id: "presets-templates", label: "Presets & templates", level: 2 },
  { id: "visibility-security", label: "Visibility & security", level: 2 },
  { id: "api-reference", label: "API reference", level: 2 },
  { id: "limits-caching", label: "Limits & caching", level: 2 },
  { id: "troubleshooting", label: "Troubleshooting", level: 2 },
];

export const DOCS_MODES: DocsModeEntry[] = [
  // Core
  {
    id: "live",
    label: "Live",
    category: "Core",
    dotClass: "bg-emerald-500",
    badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    description: "Normal production operation. No overlay is rendered.",
    whenToUse: "Default active state whenever your app is healthy and open.",
    sampleMessage: "All systems operational.",
    sampleButton: null,
    sampleRedirect: null,
  },
  {
    id: "maintenance",
    label: "Maintenance",
    category: "Core",
    dotClass: "bg-amber-500",
    badgeClass: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    description: "Pauses access behind a clean scheduled maintenance overlay.",
    whenToUse: "Database migrations, upgrades, or planned downtime windows.",
    sampleMessage: "We are upgrading our servers. Back in about 15 minutes.",
    sampleButton: "Check status",
    sampleRedirect: "https://status.example.com",
  },
  {
    id: "custom",
    label: "Custom",
    category: "Core",
    dotClass: "bg-violet-500",
    badgeClass: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    description: "Displays any custom message, CTA button, and redirect URL.",
    whenToUse: "Announcements, waitlists, campaigns, or saved presets.",
    sampleMessage: "We just launched v2.0 — claim early access now.",
    sampleButton: "Open announcement",
    sampleRedirect: "https://example.com/v2",
  },
  // Status
  {
    id: "offline",
    label: "Offline",
    category: "Status",
    dotClass: "bg-slate-500",
    badgeClass: "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
    description: "Marks the application as intentionally taken offline.",
    whenToUse: "Decommissioning, sunset periods, or overnight shutdowns.",
    sampleMessage: "This workspace is temporarily offline.",
    sampleButton: "Contact support",
    sampleRedirect: "https://example.com/support",
  },
  {
    id: "preview",
    label: "Preview",
    category: "Status",
    dotClass: "bg-fuchsia-500",
    badgeClass: "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
    description: "Identifies a staging, demo, or pre-release build.",
    whenToUse: "Internal QA links or gated partner preview deployments.",
    sampleMessage: "You are viewing a preview build. Data may reset.",
    sampleButton: "Go to production",
    sampleRedirect: "https://app.example.com",
  },
  // Away
  {
    id: "medical",
    label: "Medical / On Leave",
    category: "Away",
    dotClass: "bg-sky-500",
    badgeClass: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    description: "Signals an extended leave or medical absence.",
    whenToUse: "Solo-founder services or client portals paused for leave.",
    sampleMessage: "Temporarily away on leave. Inquiries resume Monday.",
    sampleButton: "Leave a note",
    sampleRedirect: "https://example.com/contact",
  },
  {
    id: "brb",
    label: "Be Right Back",
    category: "Away",
    dotClass: "bg-cyan-500",
    badgeClass: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
    description: "Short temporary pause for quick fixes or breaks.",
    whenToUse: "Fast hotfixes lasting a few minutes.",
    sampleMessage: "Applying a quick fix. We will be right back.",
    sampleButton: "Refresh page",
    sampleRedirect: null,
  },
  {
    id: "vacation",
    label: "Vacation",
    category: "Away",
    dotClass: "bg-teal-500",
    badgeClass: "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300",
    description: "Indicates a holiday or vacation break.",
    whenToUse: "Stores, agencies, or freelance booking sites on break.",
    sampleMessage: "Out on vacation until the 5th. Orders reopen soon.",
    sampleButton: "Get notified",
    sampleRedirect: "https://example.com/notify",
  },
  {
    id: "focus",
    label: "Focus Mode",
    category: "Away",
    dotClass: "bg-indigo-500",
    badgeClass: "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    description: "Blocks non-essential access during deep-work windows.",
    whenToUse: "Internal tools or sprint freezes.",
    sampleMessage: "Deep-work window active. Non-urgent actions are paused.",
    sampleButton: null,
    sampleRedirect: null,
  },
  // Work
  {
    id: "working",
    label: "Working",
    category: "Work",
    dotClass: "bg-blue-500",
    badgeClass: "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
    description: "Communicates active build or content updates in progress.",
    whenToUse: "Early-stage sites under active construction.",
    sampleMessage: "We are actively building this experience. Check back soon.",
    sampleButton: "Follow updates",
    sampleRedirect: "https://example.com/changelog",
  },
  {
    id: "launching",
    label: "Launching Soon",
    category: "Work",
    dotClass: "bg-indigo-400",
    badgeClass: "border-indigo-400/30 bg-indigo-400/10 text-indigo-700 dark:text-indigo-300",
    description: "Holds visitors on a clean pre-launch screen until go-live.",
    whenToUse: "Launch day countdowns before flipping straight to Live.",
    sampleMessage: "Launching shortly — refresh in a few minutes.",
    sampleButton: "Join waitlist",
    sampleRedirect: "https://example.com/waitlist",
  },
  {
    id: "migrating",
    label: "Migrating",
    category: "Work",
    dotClass: "bg-amber-600",
    badgeClass: "border-amber-600/30 bg-amber-600/10 text-amber-800 dark:text-amber-300",
    description: "Alerts users that infrastructure or data migration is running.",
    whenToUse: "Database, domain, or cloud provider transitions.",
    sampleMessage: "Database migration in progress. Writes are paused briefly.",
    sampleButton: "View progress",
    sampleRedirect: "https://status.example.com",
  },
  {
    id: "deploying",
    label: "Deploying",
    category: "Work",
    dotClass: "bg-sky-600",
    badgeClass: "border-sky-600/30 bg-sky-600/10 text-sky-800 dark:text-sky-300",
    description: "Shows a live deployment state while new assets roll out.",
    whenToUse: "Zero-downtime release gates or schema-coupled deploys.",
    sampleMessage: "Rolling out a new release. Hang tight for a moment.",
    sampleButton: null,
    sampleRedirect: null,
  },
  // Incident
  {
    id: "incident",
    label: "Incident",
    category: "Incident",
    dotClass: "bg-rose-500",
    badgeClass: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    description: "Immediate incident banner or emergency kill switch.",
    whenToUse: "Active production bugs or security investigations.",
    sampleMessage: "We are investigating an active incident. Updates every 15 min.",
    sampleButton: "Live status",
    sampleRedirect: "https://status.example.com",
  },
  {
    id: "degraded",
    label: "Degraded",
    category: "Incident",
    dotClass: "bg-yellow-500",
    badgeClass: "border-yellow-500/30 bg-yellow-500/10 text-yellow-800 dark:text-yellow-300",
    description: "Warns users about partial slowdowns or upstream issues.",
    whenToUse: "Third-party provider latency or partial feature impact.",
    sampleMessage: "Some features are experiencing slower response times.",
    sampleButton: "Incident details",
    sampleRedirect: "https://status.example.com",
  },
  {
    id: "outage",
    label: "Outage",
    category: "Incident",
    dotClass: "bg-red-600",
    badgeClass: "border-red-600/30 bg-red-600/10 text-red-700 dark:text-red-300",
    description: "Full outage holding page replacing broken app screens.",
    whenToUse: "Total service unavailability while restoring infrastructure.",
    sampleMessage: "Service is currently experiencing an outage. Our team is on it.",
    sampleButton: "Status page",
    sampleRedirect: "https://status.example.com",
  },
  // Business
  {
    id: "closed",
    label: "Closed",
    category: "Business",
    dotClass: "bg-stone-500",
    badgeClass: "border-stone-500/30 bg-stone-500/10 text-stone-700 dark:text-stone-300",
    description: "Marks a storefront or service as closed for business.",
    whenToUse: "After-hours ordering portals or temporary closures.",
    sampleMessage: "We are currently closed. Normal hours resume at 9 AM.",
    sampleButton: "View hours",
    sampleRedirect: "https://example.com/hours",
  },
  {
    id: "coming-soon",
    label: "Coming Soon",
    category: "Business",
    dotClass: "bg-purple-500",
    badgeClass: "border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300",
    description: "Polished placeholder page before public release.",
    whenToUse: "New domains, microsites, or upcoming product tiers.",
    sampleMessage: "Something new is on the way. Stay tuned.",
    sampleButton: "Notify me",
    sampleRedirect: "https://example.com/notify",
  },
  {
    id: "paused",
    label: "Paused",
    category: "Business",
    dotClass: "bg-orange-500",
    badgeClass: "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300",
    description: "Pauses user signups, checkouts, or access without teardown.",
    whenToUse: "Capacity limits, billing pauses, or inventory holds.",
    sampleMessage: "New signups are temporarily paused due to high demand.",
    sampleButton: "Join queue",
    sampleRedirect: "https://example.com/queue",
  },
  {
    id: "moved",
    label: "Moved",
    category: "Business",
    dotClass: "bg-blue-600",
    badgeClass: "border-blue-600/30 bg-blue-600/10 text-blue-700 dark:text-blue-300",
    description: "Directs visitors from a legacy URL to your new home.",
    whenToUse: "Domain rebrands, migrations, or retired paths.",
    sampleMessage: "We have moved to a new domain.",
    sampleButton: "Visit new site",
    sampleRedirect: "https://new.example.com",
  },
  {
    id: "beta",
    label: "Beta",
    category: "Business",
    dotClass: "bg-emerald-600",
    badgeClass: "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300",
    description: "Frames the app as an active beta environment.",
    whenToUse: "Open or invite-only beta deployments.",
    sampleMessage: "This product is in public beta. Share feedback anytime.",
    sampleButton: "Send feedback",
    sampleRedirect: "https://example.com/feedback",
  },
  {
    id: "holiday",
    label: "Holiday",
    category: "Business",
    dotClass: "bg-rose-400",
    badgeClass: "border-rose-400/30 bg-rose-400/10 text-rose-700 dark:text-rose-300",
    description: "Seasonal notice for holiday closures or schedules.",
    whenToUse: "Public holidays and year-end breaks.",
    sampleMessage: "Closed for the holidays. We will reopen January 2.",
    sampleButton: "Holiday schedule",
    sampleRedirect: "https://example.com/holidays",
  },
];

export const MODE_CATEGORIES = ["All", "Core", "Status", "Away", "Work", "Incident", "Business"] as const;

export interface IntegrationTab {
  id: string;
  label: string;
  filename: string;
  language: string;
  frameworkId?: FrameworkId;
  code: string;
  note: string;
}

export const INTEGRATION_TABS: IntegrationTab[] = [
  {
    id: "html",
    label: "HTML",
    filename: "index.html",
    language: "html",
    frameworkId: "html",
    note: "Works with plain HTML, static sites, Webflow, Shopify, or any framework with an index.html file.",
    code: `<!-- Place inside <head> for zero-flash mode switching -->
<script src="https://your-domain.com/switchy.js?project=YOUR_PROJECT_ID&key=pk_YOUR_PUBLIC_KEY"></script>`,
  },
  {
    id: "nextjs",
    label: "Next.js",
    filename: "app/layout.tsx",
    language: "tsx",
    frameworkId: "nextjs",
    note: "Uses beforeInteractive so Switchy runs before hydration on App Router pages.",
    code: `import Script from "next/script";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <Script
          src="https://your-domain.com/switchy.js?project=YOUR_PROJECT_ID&key=pk_YOUR_PUBLIC_KEY"
          strategy="beforeInteractive"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}`,
  },
  {
    id: "react",
    label: "React / Vite",
    filename: "index.html",
    language: "html",
    frameworkId: "react",
    note: "Add directly to Vite's root index.html (or public/index.html for Create React App).",
    code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>My App</title>
    <script src="https://your-domain.com/switchy.js?project=YOUR_PROJECT_ID&key=pk_YOUR_PUBLIC_KEY"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`,
  },
  {
    id: "vue-nuxt",
    label: "Vue / Nuxt",
    filename: "nuxt.config.ts",
    language: "ts",
    frameworkId: "nuxt",
    note: "For plain Vue, drop the <script> tag into index.html. For Nuxt, add it to app.head.script.",
    code: `export default defineNuxtConfig({
  app: {
    head: {
      script: [
        {
          src: "https://your-domain.com/switchy.js?project=YOUR_PROJECT_ID&key=pk_YOUR_PUBLIC_KEY",
        },
      ],
    },
  },
});`,
  },
  {
    id: "api-ts",
    label: "API (JS/TS)",
    filename: "lib/switchy.ts",
    language: "ts",
    note: "Always fail open to live mode if the request times out or fails so you never lock out users.",
    code: `const url =
  "https://your-domain.com/api/v1/decide?projectId=YOUR_PROJECT_ID&key=pk_YOUR_PUBLIC_KEY";

export async function getSwitchyMode() {
  try {
    const res = await fetch(url, { next: { revalidate: 5 } });
    if (!res.ok) return { mode: "live" as const };
    const json = await res.json();
    return json.data ?? { mode: "live" as const };
  } catch {
    return { mode: "live" as const };
  }
}`,
  },
  {
    id: "curl",
    label: "cURL",
    filename: "terminal",
    language: "bash",
    note: "Verify your Project ID and public key from any terminal in one second.",
    code: `curl -i "https://your-domain.com/api/v1/decide?projectId=YOUR_PROJECT_ID&key=pk_YOUR_PUBLIC_KEY"`,
  },
];

export const SSE_SNIPPET = `const url =
  "https://your-domain.com/api/v1/events/YOUR_PROJECT_ID?key=pk_YOUR_PUBLIC_KEY";

const stream = new EventSource(url);

stream.addEventListener("connected", () => {
  console.log("Switchy stream connected");
});

stream.addEventListener("mode", (event) => {
  const payload = JSON.parse(event.data);
  console.log("Mode changed:", payload);
});

stream.addEventListener("settings", (event) => {
  const payload = JSON.parse(event.data);
  console.log("Visibility updated:", payload);
});

stream.addEventListener("end", () => {
  // Server gracefully closes before the 60s serverless timeout
  stream.close();
});`;

export const MANAGEMENT_API_ROUTES = [
  { method: "POST", path: "/api/v1/auth/session", purpose: "Create or clear the 5-day __session cookie" },
  { method: "GET / POST", path: "/api/v1/projects", purpose: "List all projects or create a new project" },
  { method: "GET / PATCH / DELETE", path: "/api/v1/projects/[id]", purpose: "Read, update visibility/settings, or delete a project" },
  { method: "GET / PUT", path: "/api/v1/projects/[id]/policy", purpose: "Read or switch the active mode policy" },
  { method: "GET / POST", path: "/api/v1/projects/[id]/presets", purpose: "List or create reusable custom mode presets" },
  { method: "PATCH / DELETE", path: "/api/v1/projects/[id]/presets/[presetId]", purpose: "Update or delete a saved preset" },
  { method: "GET / POST", path: "/api/v1/projects/[id]/templates", purpose: "List or save custom HTML/CSS overlay templates" },
  { method: "POST", path: "/api/v1/projects/[id]/templates/activate", purpose: "Activate a custom overlay template (or revert to glass)" },
  { method: "DELETE", path: "/api/v1/projects/[id]/templates/[templateId]", purpose: "Delete a custom overlay template" },
  { method: "GET", path: "/api/v1/projects/[id]/audit", purpose: "See the history of who changed a mode and when" },
  { method: "GET", path: "/api/v1/projects/[id]/backup", purpose: "Download a project backup (plain JSON or encrypted)" },
  { method: "POST", path: "/api/v1/projects/[id]/restore", purpose: "Restore a project from a saved backup file" },
  { method: "GET", path: "/api/v1/health", purpose: "Check if the server, database, and cache are healthy" },
  { method: "GET / PATCH", path: "/api/v1/users/me/preferences", purpose: "Read or update global dev/domain visibility defaults" },
];

export const LIMITS_TABLE = [
  { label: "Decision API rate limit", value: `${RATE_LIMIT_MAX} req / ${RATE_LIMIT_WINDOW}s`, scope: "Per IP per project (returns 429)" },
  { label: "Redis decision cache", value: `${CACHE_TTL}s`, scope: "Keyed by projectId after key validation" },
  { label: "Edge CDN cache (/api/v1/decide)", value: "s-maxage=5, swr=10", scope: "Absorbs traffic spikes at the edge" },
  { label: "Edge CDN cache (/switchy.js)", value: "s-maxage=60, swr=300", scope: "Inlines __SWITCHY_PRELOAD dynamically" },
  { label: "SSE event replay store", value: `${EVENT_STORE_TTL}s`, scope: "Supports Last-Event-ID catch-up" },
  { label: "Blocked/paused cache", value: `${BLOCKED_CACHE_TTL}s`, scope: "Reduces Firestore reads on paused apps" },
  { label: "SSE max stream lifetime", value: "60s", scope: "Hobby-safe graceful close + retry: 60000" },
  { label: "SSE heartbeat interval", value: "25s", scope: "Keeps proxies from dropping idle streams" },
];

export const TROUBLESHOOTING_ITEMS = [
  {
    q: "My overlay isn't appearing even though the mode is set to Maintenance.",
    a: "Check four things in order: (1) Your script uses ?project=ID&key=pk_... (note: project, not projectId on /switchy.js). (2) Your project is activated (not still in pending: true). (3) On localhost, verify Hide Overlay on Dev Sites isn't enabled and localhost isn't in your devBlocklist. (4) Check domainAllowlist / domainBlocklist rules in Project Settings.",
  },
  {
    q: "Why does /api/v1/decide return pending: true?",
    a: "On a brand-new project before you click Activate in the dashboard, project.enabled is undefined. Switchy records detected: true on the very first request so the dashboard knows your integration is live, while safely returning mode: \"live\" and pending: true.",
  },
  {
    q: "I'm seeing 429 Too Many Requests from /api/v1/decide.",
    a: `The limit is ${RATE_LIMIT_MAX} requests per ${RATE_LIMIT_WINDOW} seconds per IP per project. Respect the CDN cache headers, prefer /switchy.js with its built-in __SWITCHY_PRELOAD payload, or cache decisions briefly in your server/edge layer.`,
  },
  {
    q: "What happens if Switchy is temporarily unreachable?",
    a: "Both /switchy.js and our recommended API wrapper fail open to live mode. Your app stays online for users instead of getting stuck behind an error screen.",
  },
  {
    q: "Why does the SSE stream close after ~60 seconds?",
    a: "The SSE route is intentionally Hobby-safe (maxDuration = 60, retry: 60000, 25s heartbeat) so it never causes runaway serverless billing or reconnect storms. Listen for event: end if you want to close cleanly and let users re-toggle live updates.",
  },
  {
    q: "What is the difference between /switchy.js and /api/v1/decide parameter names?",
    a: "/switchy.js expects ?project=YOUR_PROJECT_ID&key=pk_YOUR_PUBLIC_KEY. The REST endpoint /api/v1/decide expects ?projectId=YOUR_PROJECT_ID&key=pk_YOUR_PUBLIC_KEY. The SSE endpoint uses a path param: /api/v1/events/YOUR_PROJECT_ID?key=pk_YOUR_PUBLIC_KEY.",
  },
  {
    q: "How do I back up and restore my project settings?",
    a: "Open your project in the dashboard and use the Backup & Restore panel (or call GET /api/v1/projects/[id]/backup). You can keep a safe JSON copy and restore it anytime if you ever change something by mistake.",
  },
  {
    q: "Will changing a mode affect my SEO or delete my website?",
    a: "No. Switchy only places a lightweight overlay on top of your page (or returns a mode flag to your code). Your actual website code, database, and files are never touched or deleted. Flip back to Live anytime to show your normal site again.",
  },
  {
    q: "How do I check if my local or deployed Switchy server is healthy?",
    a: "Open /api/v1/health in your browser. It shows whether Firebase Admin and Upstash Redis are configured, whether any circuit breaker is open, and the current app version.",
  },
];

export const SEARCH_INDEX: SearchEntry[] = [
  ...DOCS_SIDEBAR_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      id: `nav-${item.id}`,
      title: item.label,
      description: group.title,
      category: (item.anchorId ? "Section" : "Guide") as SearchEntry["category"],
      href: item.href,
      keywords: `${group.title} ${item.label} ${item.badge ?? ""}`,
    }))
  ),
  ...DOCS_MODES.map((mode) => ({
    id: `mode-${mode.id}`,
    title: `${mode.label} (${mode.id})`,
    description: mode.description,
    category: "Mode" as const,
    href: "/docs#modes",
    keywords: `${mode.category} ${mode.whenToUse} ${mode.id}`,
  })),
  {
    id: "api-switchy-js",
    title: "GET /switchy.js",
    description: "Dynamic script loader with window.__SWITCHY_PRELOAD and fail-open live fallback",
    category: "API",
    href: "/docs#api-reference",
    keywords: "script tag preload overlay glassLayout project key",
  },
  {
    id: "api-decide",
    title: "GET /api/v1/decide",
    description: "Fetch current mode, message, buttonText, redirect, visibility, and optional template",
    category: "API",
    href: "/docs#api-reference",
    keywords: "rest json decide projectId key rate limit cors",
  },
  {
    id: "api-events",
    title: "GET /api/v1/events/[projectId]",
    description: "Hobby-safe Server-Sent Events stream with Last-Event-ID replay",
    category: "API",
    href: "/docs#api-reference",
    keywords: "sse stream real-time events connected mode settings audit end",
  },
  ...LIMITS_TABLE.map((row, idx) => ({
    id: `limit-${idx}`,
    title: `${row.label}: ${row.value}`,
    description: row.scope,
    category: "Limit" as const,
    href: "/docs#limits-caching",
    keywords: `${row.label} ${row.value} ${row.scope} ttl cache rate limit`,
  })),
];
