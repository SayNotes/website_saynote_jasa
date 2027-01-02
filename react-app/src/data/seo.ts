import type { GameTitle } from "./products";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://saynotejasa.my.id";

export const SITE_NAME = "SayNote Jasa";
export const BRAND_NAME = "SAYNOTE JOKI";
export const DEFAULT_TITLE =
  "Jasa Joki Genshin, WuWa, HSR & Endfield Manual · SayNote Jasa";
export const DEFAULT_DESCRIPTION =
  "Jasa joki game 100% manual, aman, dan transparan untuk Genshin Impact, Wuthering Waves (WuWa), Arknights: Endfield, dan Honkai: Star Rail. Rawat akun, eksplorasi map 100%, quest, oculi, & endgame clear.";

export interface FaqEntry {
  q: string;
  a: string;
}

export const HOME_FAQS: FaqEntry[] = [
  {
    q: "Dikerjakan manual tanpa cheat?",
    a: "Ya. Semua pesanan dikerjakan manual oleh penjoki terverifikasi, tanpa script, macro, bot, atau mod. Item langka tidak dipakai tanpa izin pemilik akun.",
  },
  {
    q: "Kenapa tidak diminta UID atau password?",
    a: "Supaya checkout cepat dan privasi akun terjaga. Detail akun dan OTP cukup dikirim lewat WhatsApp resmi Admin.",
  },
  {
    q: "Akun masih bisa saya mainkan sendiri?",
    a: "Bisa. Infokan jam main Anda ke Admin, penjoki hanya login di luar jam tersebut.",
  },
  {
    q: "Ada biaya tambahan untuk QRIS?",
    a: "Tidak, biaya admin Rp 0. QRIS bisa dibayar dari DANA, GoPay, OVO, ShopeePay, dan semua M-Banking.",
  },
  {
    q: "Bagaimana cara melacak pesanan?",
    a: "Buka Cek Order dan masukkan kode invoice (contoh: JOK-A1B2C3), tanpa login. Jika masuk dengan Google, riwayat & bukti tersimpan di Profil.",
  },
];

export type GameSlug =
  | "genshin-impact"
  | "wuthering-waves"
  | "arknights-endfield"
  | "honkai-star-rail";

export interface GameLandingConfig {
  slug: GameSlug;
  game: GameTitle;
  displayName: string;
  shortName: string;
  icon: string;
  bannerImage: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  h1: string;
  tagline: string;
  intro: string;
  highlights: string[];
  faqs: FaqEntry[];
}

export const GAME_LANDING_LIST: GameLandingConfig[] = [
  {
    slug: "genshin-impact",
    game: "Genshin Impact",
    displayName: "Genshin Impact",
    shortName: "Genshin",
    icon: "/images/54795ec619ebda94c86d00184861c96f.webp",
    bannerImage: "/images/banner-genshin.jpg",
    metaTitle: "Jasa Joki Genshin Impact Manual & Aman",
    metaDescription:
      "Jasa joki Genshin Impact 100% manual tanpa cheat: rawat akun, eksplorasi map 100% Mondstadt s.d. Natlan, Nod-Krai & Snezhnaya, joki Oculi (Lunoculus & Cryoculus), Archon/World Quest, Spiral Abyss, & Imaginarium Theater.",
    keywords: [
      "jasa joki genshin impact",
      "joki genshin manual",
      "joki eksplorasi map genshin",
      "joki eksplorasi natlan",
      "joki eksplorasi nod-krai",
      "joki eksplorasi snezhnaya",
      "joki oculi genshin",
      "joki lunoculus cryoculus",
      "rawat akun genshin impact",
      "joki spiral abyss",
      "saynote jasa",
    ],
    h1: "Jasa Joki Genshin Impact 100% Manual",
    tagline: "Teyvat · Mondstadt hingga Nod-Krai & Snezhnaya",
    intro:
      "Layanan joki Genshin Impact manual tanpa cheat atau script untuk rawat akun harian/bulanan, eksplorasi map 100% seluruh region (Mondstadt, Liyue, Inazuma, Sumeru, Fontaine, Natlan, Nod-Krai, hingga Snezhnaya), pengumpulan Oculi penuh, Archon & World Quest, Spiral Abyss, Imaginarium Theater, hingga farming material karakter.",
    highlights: [
      "Eksplorasi Map 100% semua region termasuk Natlan, Nod-Krai & Snezhnaya",
      "Joki Oculi lengkap: Anemoculus s.d. Pyroculus, Lunoculus & Cryoculus",
      "Paket Quest Prasyarat Eksplorasi, Archon Quest & World Quest",
      "Rawat Akun Resin, Spiral Abyss 36★, Imaginarium Theater & Mancing",
    ],
    faqs: [
      {
        q: "Apakah joki eksplorasi map Genshin sudah termasuk World Quest?",
        a: "Layanan Eksplorasi Map bersifat Explore Only (100% chest, puzzle, tantangan, dan teleport permukaan). Jika ada World Quest prasyarat yang belum selesai agar map bisa tembus 100%, Anda bisa menambahkannya langsung dari daftar prasyarat di dalam detail produk.",
      },
      {
        q: "Bagaimana jika map masih gelap atau 0% total?",
        a: "Tetap bisa dikerjakan. Untuk map Genshin Impact yang masih gelap/0% total (Statue & Teleport permukaan belum terbuka), akan ada biaya tambahan pembukaan teleport yang dikoordinasikan terlebih dahulu melalui WhatsApp Admin.",
      },
      {
        q: "Apakah tersedia joki Lunoculus (Nod-Krai) dan Cryoculus (Snezhnaya)?",
        a: "Ya. Di layanan Joki Oculi & Offering tersedia semua region mulai dari Anemoculus (Mondstadt), Geoculus, Electroculus, Dendroculus, Hydroculus, Pyroculus, Lunoculus (Nod-Krai), hingga Cryoculus (Snezhnaya Ver. 7.0–7.2).",
      },
      {
        q: "Apakah akun aman dari ban dan Primogem tetap utuh?",
        a: "100% dikerjakan manual tanpa cheat/mod/macro. Penjoki tidak akan memakai Primogem, Fragile Resin, atau item langka tanpa persetujuan pemilik akun, dan progres bisa dipantau melalui Cek Order.",
      },
    ],
  },
  {
    slug: "wuthering-waves",
    game: "Wuthering Waves",
    displayName: "Wuthering Waves",
    shortName: "WuWa",
    icon: "/images/wuwa-icon.jpg",
    bannerImage: "/images/banner-wuwa.jpg",
    metaTitle: "Jasa Joki Wuthering Waves (WuWa) Manual & Aman",
    metaDescription:
      "Jasa joki Wuthering Waves (WuWa) 100% manual: rawat akun Waveplate harian/bulanan, Main Quest & Companion Story, Event Permanen, Tower of Adversity, Whimpering Wastes, & farming material Resonator.",
    keywords: [
      "jasa joki wuthering waves",
      "jasa joki wuwa",
      "joki wuwa manual",
      "rawat akun wuwa",
      "joki main quest wuwa",
      "joki event permanen wuwa",
      "joki tower of adversity",
      "joki whimpering wastes",
      "joki eksplorasi wuwa",
      "saynote jasa",
    ],
    h1: "Jasa Joki Wuthering Waves (WuWa) 100% Manual",
    tagline: "Solaris-3 · Huanglong, Rinascita, Septimont, Lahai-Roi & Mengzhou",
    intro:
      "Layanan joki Wuthering Waves (WuWa) 100% manual dan aman untuk rawat akun harian, mingguan, maupun bulanan, pengerjaan Main Quest & Companion Story, Event Permanen, clear endgame Tower of Adversity (ToA) & Whimpering Wastes, hingga farming material upgrade Resonator.",
    highlights: [
      "Rawat Akun Harian, Mingguan & Bulanan (habiskan Waveplate bebas request)",
      "Main Quest, Companion Story, Exploration Quest & Event Permanen lengkap",
      "Endgame Clear: Tower of Adversity (ToA), Whimpering Wastes & Hologram",
      "Farming Material Ascension & Skill Resonator 100% manual",
    ],
    faqs: [
      {
        q: "Apakah bisa request spend Waveplate harian di paket Rawat Akun WuWa?",
        a: "Bisa. Anda bebas menentukan domain/Tacet Field/boss atau material Resonator yang ingin di-farming selama masa rawat akun melalui chat WhatsApp Admin.",
      },
      {
        q: "Apakah joki Event Permanen Wuthering Waves tersedia?",
        a: "Ya, tersedia layanan khusus kategori Event Permanen untuk menyelesaikan mode Combat, Leisure, Eksplorasi, hingga Foto dari versi awal hingga patch terbaru.",
      },
      {
        q: "Apakah Astrite dan Lustrous/Radiant Tide aman selama joki?",
        a: "Aman. Penjoki dilarang keras melakukan pull atau memakai Astrite, Crystal Solvent, maupun item langka tanpa izin tertulis dari pemilik akun.",
      },
      {
        q: "Bagaimana cara memantau progres order WuWa?",
        a: "Setelah checkout QRIS bebas biaya admin, Anda mendapat kode invoice (JOK-XXXXXX) untuk memantau status pengerjaan dan melihat bukti screenshot hasil di halaman Cek Order.",
      },
    ],
  },
  {
    slug: "arknights-endfield",
    game: "Arknights: Endfield",
    displayName: "Arknights: Endfield",
    shortName: "Endfield",
    icon: "/images/endfield-icon.jpg",
    bannerImage: "/images/banner-endfield.jpg",
    metaTitle: "Jasa Joki Arknights: Endfield Manual & Aman",
    metaDescription:
      "Jasa joki Arknights: Endfield 100% manual: rawat akun Sanity, eksplorasi map 100% Valley IV & Wuling, joki Aurylene & Protocol Datalogger, Main Story Chapter 1–2, serta Operator Story.",
    keywords: [
      "jasa joki arknights endfield",
      "joki endfield manual",
      "joki eksplorasi endfield",
      "joki valley iv endfield",
      "joki wuling endfield",
      "joki aurylene endfield",
      "joki main story endfield",
      "joki operator story endfield",
      "rawat akun endfield",
      "saynote jasa",
    ],
    h1: "Jasa Joki Arknights: Endfield 100% Manual",
    tagline: "Talos-II · Eksplorasi Valley IV & Wuling, Aurylene & Main Story",
    intro:
      "Layanan joki Arknights: Endfield 100% manual tanpa cheat untuk rawat akun harian/bulanan, eksplorasi map 100% seluruh zona Valley IV & Wuling, pengumpulan Aurylene & Protocol Datalogger, Main Story Chapter 1–2, serta Operator Story & Exploration Quest.",
    highlights: [
      "Eksplorasi Map 100% seluruh zona Valley IV (6 zona) & Wuling (12 zona)",
      "Joki Full Aurylene, Protocol Datalogger & pembukaan titik Tele-Protocol",
      "Main Story Chapter 1 (Valley IV) & Chapter 2 (Wuling) per Process",
      "Operator Story, Exploration Quest & Rawat Akun Sanity harian/bulanan",
    ],
    faqs: [
      {
        q: "Apa syarat untuk pesan Eksplorasi Map 100% Valley IV atau Wuling?",
        a: "Pastikan kabut map sudah hilang semua dan zona terkait sudah terbuka lewat Main Story atau Exploration Quest prasyarat. Jika ada quest pembuka area yang belum selesai, Anda bisa menambahkannya langsung dari prasyarat di detail produk.",
      },
      {
        q: "Apakah bisa pesan Main Story Endfield per Process saja?",
        a: "Bisa. Baik Main Story Chapter 1: Valley IV maupun Chapter 2: Wuling bisa dicentang satuan sesuai progres cerita akun Anda saat ini.",
      },
      {
        q: "Apakah tersedia jasa kumpulkan Aurylene saja tanpa full eksplorasi?",
        a: "Tersedia. Anda bisa memilih layanan Joki Aurylene & Datalogger Endfield untuk region Valley IV maupun Wuling secara terpisah.",
      },
      {
        q: "Apakah Oroberyl dan aset akun tetap aman selama joki?",
        a: "Ya, pengerjaan 100% manual dan penjoki tidak akan menyentuh Oroberyl atau melakukan headhunting/gacha tanpa persetujuan pemilik akun.",
      },
    ],
  },
  {
    slug: "honkai-star-rail",
    game: "Honkai Star Rail",
    displayName: "Honkai: Star Rail",
    shortName: "HSR",
    icon: "/images/e52da5a31de788599378924f0e639557.webp",
    bannerImage: "/images/banner-hsr.jpg",
    metaTitle: "Jasa Joki Honkai: Star Rail (HSR) Manual & Aman",
    metaDescription:
      "Jasa joki Honkai: Star Rail (HSR) 100% manual: rawat akun Trailblaze Power, Trailblaze Mission, Simulated & Divergent Universe, Memory of Chaos, Pure Fiction, & eksplorasi map.",
    keywords: [
      "jasa joki honkai star rail",
      "jasa joki hsr",
      "joki hsr manual",
      "rawat akun hsr",
      "joki trailblaze mission",
      "joki memory of chaos",
      "joki divergent universe",
      "joki eksplorasi hsr",
      "saynote jasa",
    ],
    h1: "Jasa Joki Honkai: Star Rail (HSR) 100% Manual",
    tagline: "Astral Express · Rawat Akun, Trailblaze Mission & Endgame Clear",
    intro:
      "Layanan joki Honkai: Star Rail (HSR) 100% manual dan aman mencakup rawat akun Trailblaze Power harian/bulanan, Trailblaze & Companion Mission, Simulated/Divergent Universe, Endgame Clear (Memory of Chaos, Pure Fiction, Apocalyptic Shadow), serta eksplorasi chest & collectible.",
    highlights: [
      "Rawat Akun Daily Training, 240 Trailblaze Power & Echo of War",
      "Endgame Clear: Memory of Chaos (MoC), Pure Fiction & Apocalyptic Shadow",
      "Trailblaze Mission, Companion Mission & Simulated/Divergent Universe",
      "Eksplorasi Chest, Warp Trotter & Collectible per planet",
    ],
    faqs: [
      {
        q: "Bagaimana jika status layanan Honkai: Star Rail sedang tutup sementara?",
        a: "Saat slot HSR sedang tutup sementara, Anda tetap dapat mengecek daftar paket dan menghubungi Admin via WhatsApp untuk menanyakan jadwal pembukaan slot berikutnya.",
      },
      {
        q: "Apakah joki HSR dikerjakan manual tanpa auto-script atau bot?",
        a: "Ya, 100% manual langsung dimainkan oleh penjoki terverifikasi tanpa script atau program pihak ketiga.",
      },
      {
        q: "Apakah Stellar Jade dan Fuel aman tidak dipakai sembarangan?",
        a: "Aman. Penjoki tidak akan menggunakan Stellar Jade, Star Rail Pass, maupun Fuel tanpa izin tertulis dari pemilik akun.",
      },
      {
        q: "Apakah akun tetap bisa saya mainkan saat pesanan berlangsung?",
        a: "Bisa, cukup infokan jam main Anda kepada Admin lewat WhatsApp agar sesi login tidak bertabrakan.",
      },
    ],
  },
];

export const GAME_LANDING_BY_SLUG: Record<GameSlug, GameLandingConfig> =
  GAME_LANDING_LIST.reduce(
    (acc, item) => {
      acc[item.slug] = item;
      return acc;
    },
    {} as Record<GameSlug, GameLandingConfig>
  );

export function getGameLandingBySlug(slug: string): GameLandingConfig | null {
  return (GAME_LANDING_BY_SLUG as Record<string, GameLandingConfig>)[slug] || null;
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    alternateName: BRAND_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo-saynote.png`,
    email: "saynote.joki@gmail.com",
    description: DEFAULT_DESCRIPTION,
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: BRAND_NAME,
    url: SITE_URL,
    inLanguage: "id-ID",
  };
}

export function buildFaqJsonLd(faqs: FaqEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function buildGameServiceJsonLd(
  config: GameLandingConfig,
  serviceNames: string[],
  minPrice?: number
) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: config.h1,
    serviceType: `Jasa Joki ${config.displayName}`,
    description: config.metaDescription,
    url: `${SITE_URL}/joki/${config.slug}`,
    image: `${SITE_URL}${config.bannerImage}`,
    areaServed: {
      "@type": "Country",
      name: "Indonesia",
    },
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    ...(minPrice && minPrice > 0
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "IDR",
            lowPrice: minPrice,
            offerCount: Math.max(1, serviceNames.length),
          },
        }
      : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `Layanan Joki ${config.displayName}`,
      itemListElement: serviceNames.slice(0, 20).map((name) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name,
        },
      })),
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
