export const siteConfig = {
  name: "Switchy",
  title: "Switchy — Real-Time Mode Control for Your Apps",
  description:
    "Flip any website or app between live, maintenance, offline, and incident modes in real time. Zero deployments, sub-100ms edge decisions, and a living Mosaic studio.",
  version: "0.0.1",
  themeColor: "#b8d0e8",
} as const;

export type SiteConfig = typeof siteConfig;
