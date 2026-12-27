export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://switchyy.eu.cc"
).replace(/\/+$/, "");
export const SITE_NAME = "Switchy";
export const SITE_DESCRIPTION =
  "Real-time feature flags and mode control for your apps. Switch between live, maintenance, offline, and incident modes instantly — no redeployments needed.";
export const GOOGLE_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || "";

export const KEYWORDS = [
  "Switchy",
  "switchyy.eu.cc",
  "feature flags",
  "feature flag service",
  "maintenance mode",
  "maintenance page",
  "real-time mode switching",
  "app mode control",
  "kill switch",
  "remote config",
  "feature toggles",
  "instant mode change",
];

export const JSON_LD_WEBSITE = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/docs?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

export const JSON_LD_ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/favicon-512.png`,
};

export const JSON_LD_SOFTWARE = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  description: SITE_DESCRIPTION,
  url: SITE_URL,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};
