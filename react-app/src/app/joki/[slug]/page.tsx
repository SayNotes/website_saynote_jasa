import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GameLandingPage from "@/components/pages/GameLandingPage";
import { storeProducts } from "@/data/products";
import { fetchStorefrontSeed } from "@/lib/supabase/storefrontServer";
import {
  GAME_LANDING_LIST,
  SITE_NAME,
  SITE_URL,
  getGameLandingBySlug,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildGameServiceJsonLd,
} from "@/data/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return GAME_LANDING_LIST.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const config = getGameLandingBySlug(slug);
  if (!config) return {};

  const canonicalPath = `/joki/${config.slug}`;
  return {
    title: config.metaTitle,
    description: config.metaDescription,
    keywords: config.keywords,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: `${SITE_URL}${canonicalPath}`,
      siteName: SITE_NAME,
      title: `${config.metaTitle} · ${SITE_NAME}`,
      description: config.metaDescription,
      images: [
        {
          url: config.bannerImage,
          width: 1920,
          height: 1080,
          alt: `${config.h1} — ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${config.metaTitle} · ${SITE_NAME}`,
      description: config.metaDescription,
      images: [config.bannerImage],
    },
  };
}

export default async function GameJokiRoutePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const config = getGameLandingBySlug(slug);
  if (!config) notFound();

  const seed = await fetchStorefrontSeed();
  const liveGameServices = (seed?.services || []).filter(
    (s) =>
      String(s.game || "") === config.game &&
      String(s.availability_mode || "active") !== "hidden"
  );

  const fallbackGameServices = storeProducts.filter(
    (p) => p.game === config.game && p.availabilityMode !== "hidden"
  );

  const serviceNames =
    liveGameServices.length > 0
      ? liveGameServices.map((s) => String(s.name || "")).filter(Boolean)
      : fallbackGameServices.map((p) => p.name);

  const rawPrices =
    liveGameServices.length > 0
      ? liveGameServices.map((s) => Number(s.price) || 0).filter((n) => n > 0)
      : fallbackGameServices.map((p) => p.price).filter((n) => n > 0);
  const minPrice = rawPrices.length > 0 ? Math.min(...rawPrices) : undefined;

  const jsonLd = [
    buildGameServiceJsonLd(config, serviceNames, minPrice),
    buildFaqJsonLd(config.faqs),
    buildBreadcrumbJsonLd([
      { name: "Beranda", path: "/" },
      { name: `Jasa Joki ${config.displayName}`, path: `/joki/${config.slug}` },
    ]),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GameLandingPage slug={config.slug} />
    </>
  );
}
