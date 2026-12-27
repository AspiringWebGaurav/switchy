"use client";

import MosaicPromptTemplate, {
  type MosaicFeature,
  type MosaicPlan,
} from "@/components/ui/mosaic-prompt-template";
import { siteConfig } from "@/config/site";
import { useSwitchyTheme } from "@/hooks/use-switchy-theme";
import { useAuth } from "@/hooks/use-auth";
import { SwitchyHeroActions } from "./switchy-hero-actions";

const SWITCHY_FEATURES: MosaicFeature[] = [
  {
    icon: "bolt",
    title: "Instant mode switching",
    body: "Toggle any app between Live, Maintenance, Offline, or Incident modes in seconds—zero redeploys or DNS flips required.",
  },
  {
    icon: "eye",
    title: "Key-verified edge decisions",
    body: "Every decision validates your project public key before reading cache, keeping private overlays strictly scoped.",
  },
  {
    icon: "spark",
    title: "Custom overlay templates",
    body: "Author branded HTML/CSS screens or use the built-in glass layout served straight from your Switchy control plane.",
  },
  {
    icon: "window",
    title: "Allowlist & blocklist rules",
    body: "Suppress overlays on localhost dev ports, preview branches, or specific production domains with granular rules.",
  },
  {
    icon: "bars",
    title: "Opt-in audit & live stream",
    body: "Inspect historical audit logs on demand and toggle Live Stream only when you need real-time event monitoring.",
  },
  {
    icon: "code",
    title: "One lightweight script tag",
    body: "Drop switchy.js into Next.js, React, Vue, Svelte, or plain HTML. Caches locally with zero aggressive polling.",
  },
];

const SWITCHY_PLANS: MosaicPlan[] = [
  {
    name: "Hobby",
    blurb: "Zero-burn defaults for personal sites, side projects, and local development.",
    price: 0,
    cta: "Start free",
    features: [
      "Unlimited local testing",
      "Public key validation",
      "Built-in glass overlay",
      "On-demand audit log refresh",
    ],
  },
  {
    name: "Pro",
    blurb: "For production apps needing custom templates, presets, and domain rules.",
    price: 12,
    badge: "POPULAR",
    featured: true,
    cta: "Open Dashboard",
    features: [
      "Custom HTML/CSS templates",
      "Domain allowlist & blocklist",
      "Opt-in live SSE event stream",
      "Multi-project mode presets",
    ],
  },
  {
    name: "Team",
    blurb: "Shared mode governance with audit history across every staging and prod app.",
    price: 39,
    cta: "Read Docs",
    features: [
      "Role-ready audit trail",
      "Priority edge caching",
      "Dedicated integration support",
      "Custom SLA & webhooks",
    ],
  },
];

export function LandingView() {
  const { theme, setTheme } = useSwitchyTheme();
  const { isAuthenticated } = useAuth();

  return (
    <MosaicPromptTemplate
      brand={siteConfig.name}
      accent="ice"
      theme={theme}
      onThemeChange={setTheme}
      headline={["Control every", "app mode live"]}
      heroContent={<SwitchyHeroActions />}
      prompts={[
        "Switch checkout-app to maintenance mode for 15 minutes...",
        "Show an incident banner on api.example.com with a status link...",
        "Hide the dev overlay on localhost:3000 while testing...",
        "Activate the holiday glass template on my storefront...",
      ]}
      platforms={[
        { label: "Next.js", icon: "window" },
        { label: "React SPA", icon: "phone" },
        { label: "Static HTML", icon: "bars" },
        { label: "Edge API", icon: "game" },
      ]}
      models={["Live", "Maintenance", "Offline"]}
      buildSteps={[
        "Validating project public key",
        "Checking Redis decision cache",
        "Applying domain visibility rules",
        "Preparing overlay layout",
        "Syncing dashboard state",
      ]}
      featuresKicker="Capabilities"
      featuresTitle="Built for calm ops"
      featuresLede="Everything you need to pause, guide, or protect visitors—without shipping a hotfix."
      features={SWITCHY_FEATURES}
      pricingKicker="Pricing"
      pricingTitle="Simple & Hobby-safe"
      pricingLede="Start free with zero background burn. Upgrade only when your team scales."
      pricingComingSoon
      plans={SWITCHY_PLANS}
      navItems={[
        { id: "features", label: "Features", href: "/features" },
        { id: "pricing", label: "Pricing", href: "/pricing" },
        { id: "docs", label: "Docs", href: "/docs" },
      ]}
      ctaLabel={isAuthenticated ? "Dashboard" : "Sign in"}
      ctaHref={isAuthenticated ? "/dashboard" : "/login"}
      footerNote={`${siteConfig.name} v${siteConfig.version} — Real-time mode control`}
      footerLinks={[
        { href: "/how-it-works", label: "How it works" },
        { href: "/privacy", label: "Privacy" },
        { href: "/terms", label: "Terms" },
        { href: "/license", label: "License" },
      ]}
    />
  );
}
