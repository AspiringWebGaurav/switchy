import { ReactNode } from "react";
import { Metadata } from "next";
import { StudioShell } from "@/components/shared/studio-shell";
import { LegalShell } from "@/components/legal/legal-shell";

export const metadata: Metadata = {
  title: "Legal & Policies",
};

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <StudioShell>
      <LegalShell>{children}</LegalShell>
    </StudioShell>
  );
}
