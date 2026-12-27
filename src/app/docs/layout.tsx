import { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/config/seo";
import { StudioShell } from "@/components/shared/studio-shell";

export const metadata: Metadata = {
  title: {
    default: "Documentation",
    template: `%s | Docs | ${SITE_NAME}`,
  },
  description: `Complete documentation for ${SITE_NAME}: quickstart, SDK & API reference, all 22 modes, real-time SSE, visibility rules, and architecture.`,
  alternates: {
    canonical: `${SITE_URL}/docs`,
  },
};

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Documentation",
        item: `${SITE_URL}/docs`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <StudioShell>
        <div className="min-h-[calc(100svh-4rem)] flex flex-col">
          {children}
        </div>
      </StudioShell>
    </>
  );
}
