import type { Metadata } from "next";
import { StudioShell } from "@/components/shared/studio-shell";
import { PricingView } from "@/components/shared/pricing-view";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, Hobby-safe pricing for Switchy real-time mode control. Preview Switchy's live Glass overlay and explore Hobby, Pro, and Team plans.",
  alternates: {
    canonical: "/pricing",
  },
};

export default function PricingPage() {
  return (
    <StudioShell>
      <PricingView />
    </StudioShell>
  );
}
