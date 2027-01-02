import type { Metadata } from "next";
import AppShell from "@/components/Layouts/AppShell";
import { HOME_FAQS, buildFaqJsonLd } from "@/data/seo";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Page() {
  const faqSchema = buildFaqJsonLd(HOME_FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <AppShell initialView="home" />
    </>
  );
}
