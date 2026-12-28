export interface PrerequisiteCartTarget {
  productId: number;
  variantId: string;
}

export interface PrerequisiteOpenTarget {
  productId: number;
  variantIds?: string[];
  search?: string;
}

export interface PrerequisiteItemLink {
  /** Substring unik (case-insensitive) untuk mencocokkan baris prasyarat di detailInfo */
  match: string;
  /** Target varian yang langsung ditambahkan ke keranjang; kosongkan jika hanya mengarahkan ke produk */
  targets?: PrerequisiteCartTarget[];
  /** Produk yang dibuka ketika pelanggan ingin melihat detail atau memilih manual */
  openProductId: number;
  /** Varian yang otomatis ditandai saat membuka modal produk tujuan */
  openVariantIds?: string[];
  /** Kata kunci filter awal di modal produk tujuan (berguna untuk produk dengan 12+ varian) */
  openSearch?: string;
  /** Label tombol khusus jika hanya mengarahkan ke produk (mis. "Pilih Process") */
  openLabel?: string;
}

export interface ProductPrerequisiteConfig {
  /** Pintasan ke produk paket prasyarat lengkap (opsional, tampil di bawah daftar) */
  bundleLink?: {
    productId: number;
    variantIds?: string[];
    search?: string;
    label: string;
  };
  items: PrerequisiteItemLink[];
}

export const PRODUCT_PREREQUISITE_LINKS: Record<number, ProductPrerequisiteConfig> = {
  // === GENSHIN IMPACT ===
  // [129] Eksplorasi Map Mondstadt
  129: {
    bundleLink: {
      productId: 141,
      variantIds: ["gi-prereq-mondstadt"],
      label: "Paket Quest Prasyarat Mondstadt",
    },
    items: [
      {
        match: "archon quest mondstadt",
        targets: [
          { productId: 103, variantId: "gi-mond-1" },
          { productId: 103, variantId: "gi-mond-2" },
          { productId: 103, variantId: "gi-mond-3" },
        ],
        openProductId: 103,
        openVariantIds: ["gi-mond-1", "gi-mond-2", "gi-mond-3"],
      },
      {
        match: "a long day in the mountains",
        targets: [{ productId: 131, variantId: "gi-wq-windrest" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-windrest"],
        openSearch: "Mondstadt",
      },
      {
        match: "dragonspine",
        targets: [{ productId: 131, variantId: "gi-wq-dragonspine" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-dragonspine"],
        openSearch: "Mondstadt",
      },
      {
        match: "the wind has ceased",
        targets: [{ productId: 131, variantId: "gi-wq-templespace" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-templespace"],
        openSearch: "Mondstadt",
      },
    ],
  },

  // [133] Eksplorasi Map Liyue
  133: {
    bundleLink: {
      productId: 141,
      variantIds: ["gi-prereq-liyue"],
      label: "Paket Quest Prasyarat Liyue",
    },
    items: [
      {
        match: "nine pillars of peace",
        targets: [{ productId: 131, variantId: "gi-wq-liyue-classic" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-liyue-classic"],
        openSearch: "Liyue",
      },
      {
        match: "the chasm delvers",
        targets: [{ productId: 131, variantId: "gi-wq-chasm" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-chasm"],
        openSearch: "Liyue",
      },
      {
        match: "chenyu's blessings",
        targets: [{ productId: 131, variantId: "gi-wq-chenyu" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-chenyu"],
        openSearch: "Liyue",
      },
    ],
  },

  // [134] Eksplorasi Map Inazuma
  134: {
    bundleLink: {
      productId: 141,
      variantIds: ["gi-prereq-inazuma"],
      label: "Paket Quest Prasyarat Inazuma",
    },
    items: [
      {
        match: "sacred sakura cleansing",
        targets: [{ productId: 131, variantId: "gi-wq-sakura" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-sakura"],
        openSearch: "Inazuma",
      },
      {
        match: "tatara tales",
        targets: [{ productId: 131, variantId: "gi-wq-tatara" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-tatara"],
        openSearch: "Inazuma",
      },
      {
        match: "orobashi's legacy",
        targets: [{ productId: 131, variantId: "gi-wq-orobashi" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-orobashi"],
        openSearch: "Inazuma",
      },
      {
        match: "moon-bathed deep",
        targets: [{ productId: 131, variantId: "gi-wq-watatsumi" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-watatsumi"],
        openSearch: "Inazuma",
      },
      {
        match: "seirai stormchasers",
        targets: [{ productId: 131, variantId: "gi-wq-seirai" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-seirai"],
        openSearch: "Inazuma",
      },
      {
        match: "through the mists",
        targets: [{ productId: 131, variantId: "gi-wq-tsurumi" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-tsurumi"],
        openSearch: "Inazuma",
      },
      {
        match: "byakuyakoku",
        targets: [{ productId: 131, variantId: "gi-wq-enkanomiya" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-enkanomiya"],
        openSearch: "Inazuma",
      },
    ],
  },

  // [135] Eksplorasi Map Sumeru
  135: {
    bundleLink: {
      productId: 141,
      variantIds: ["gi-prereq-sumeru"],
      label: "Paket Quest Prasyarat Sumeru",
    },
    items: [
      {
        match: "aranyaka",
        targets: [{ productId: 131, variantId: "gi-wq-aranyaka" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-aranyaka"],
        openSearch: "Sumeru",
      },
      {
        match: "golden slumber",
        targets: [{ productId: 131, variantId: "gi-wq-golden" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-golden"],
        openSearch: "Sumeru",
      },
      {
        match: "dirge of bilqis",
        targets: [{ productId: 131, variantId: "gi-wq-bilqis" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-bilqis"],
        openSearch: "Sumeru",
      },
      {
        match: "khvarena of good and evil",
        targets: [{ productId: 131, variantId: "gi-wq-khvarena" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-khvarena"],
        openSearch: "Sumeru",
      },
    ],
  },

  // [136] Eksplorasi Map Fontaine
  136: {
    bundleLink: {
      productId: 141,
      variantIds: ["gi-prereq-fontaine"],
      label: "Paket Quest Prasyarat Fontaine",
    },
    items: [
      {
        match: "ann of the narzissenkreuz",
        targets: [{ productId: 131, variantId: "gi-wq-ann" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-ann"],
        openSearch: "Fontaine",
      },
      {
        match: "ancient colors",
        targets: [{ productId: 131, variantId: "gi-wq-ancientcolors" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-ancientcolors"],
        openSearch: "Fontaine",
      },
      {
        match: "research institute chronicles",
        targets: [{ productId: 131, variantId: "gi-wq-institute" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-institute"],
        openSearch: "Fontaine",
      },
      {
        match: "unfinished comedy",
        targets: [{ productId: 131, variantId: "gi-wq-unfinished" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-unfinished"],
        openSearch: "Fontaine",
      },
      {
        match: "in the wake of narcissus",
        targets: [{ productId: 131, variantId: "gi-wq-wake" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-wake"],
        openSearch: "Fontaine",
      },
      {
        match: "wild fairy of erinnyes",
        targets: [{ productId: 131, variantId: "gi-wq-erinnyes" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-erinnyes"],
        openSearch: "Fontaine",
      },
      {
        match: "canticles of harmony",
        targets: [{ productId: 131, variantId: "gi-wq-remuria" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-remuria"],
        openSearch: "Fontaine",
      },
    ],
  },

  // [137] Eksplorasi Map Natlan
  137: {
    bundleLink: {
      productId: 141,
      variantIds: ["gi-prereq-natlan"],
      label: "Paket Quest Prasyarat Natlan",
    },
    items: [
      {
        match: "chosen of dragons",
        targets: [{ productId: 131, variantId: "gi-wq-chosendragons" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-chosendragons"],
        openSearch: "Natlan",
      },
      {
        match: "lost traveler in the ashen realm",
        targets: [{ productId: 131, variantId: "gi-wq-ochkanatlan" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-ochkanatlan"],
        openSearch: "Natlan",
      },
      {
        match: "investigator of ancient ruins",
        targets: [{ productId: 131, variantId: "gi-wq-atocpan" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-atocpan"],
        openSearch: "Natlan",
      },
      {
        match: "easybreeze holiday resort",
        targets: [{ productId: 131, variantId: "gi-wq-easybreeze" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-easybreeze"],
        openSearch: "Natlan",
      },
    ],
  },

  // [138] Eksplorasi Map Nod-Krai
  138: {
    bundleLink: {
      productId: 141,
      variantIds: ["gi-prereq-nodkrai"],
      label: "Paket Quest Prasyarat Nod-Krai",
    },
    items: [
      {
        match: "tale-telling heart",
        targets: [{ productId: 131, variantId: "gi-wq-lempo" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-lempo"],
        openSearch: "Nod-Krai",
      },
      {
        match: "for a green island",
        targets: [{ productId: 131, variantId: "gi-wq-hiisi" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-hiisi"],
        openSearch: "Nod-Krai",
      },
      {
        match: "priorities first",
        targets: [{ productId: 131, variantId: "gi-wq-paha" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-paha"],
        openSearch: "Nod-Krai",
      },
      {
        match: "a star out of time",
        targets: [{ productId: 131, variantId: "gi-wq-voidsea" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-voidsea"],
        openSearch: "Nod-Krai",
      },
      {
        match: "project moongazer",
        targets: [{ productId: 131, variantId: "gi-wq-frostmoon" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-frostmoon"],
        openSearch: "Nod-Krai",
      },
    ],
  },

  // [139] Eksplorasi Map Snezhnaya
  139: {
    bundleLink: {
      productId: 141,
      variantIds: ["gi-prereq-snez-full"],
      label: "Paket Quest Prasyarat Snezhnaya",
    },
    items: [
      {
        match: "archon quest snezhnaya",
        targets: [
          { productId: 126, variantId: "gi-snez-1" },
          { productId: 126, variantId: "gi-snez-2" },
        ],
        openProductId: 126,
        openVariantIds: ["gi-snez-1", "gi-snez-2"],
      },
      {
        match: "burn the storehouses",
        targets: [{ productId: 131, variantId: "gi-wq-volkodlak" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-volkodlak"],
        openSearch: "Snezhnaya",
      },
      {
        match: "disputes without honor",
        targets: [
          { productId: 131, variantId: "gi-wq-blizzard" },
          { productId: 131, variantId: "gi-wq-disputes" },
        ],
        openProductId: 131,
        openVariantIds: ["gi-wq-blizzard", "gi-wq-disputes"],
        openSearch: "Snezhnaya",
      },
      {
        match: "in the dwelling of life",
        targets: [{ productId: 131, variantId: "gi-wq-blizzard" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-blizzard"],
        openSearch: "Snezhnaya",
      },
      {
        match: "hesperides of love and hate",
        targets: [{ productId: 131, variantId: "gi-wq-blizzard" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-blizzard"],
        openSearch: "Snezhnaya",
      },
      {
        match: "crystal city in the gorge",
        targets: [{ productId: 131, variantId: "gi-wq-shadowrealm" }],
        openProductId: 131,
        openVariantIds: ["gi-wq-shadowrealm"],
        openSearch: "Snezhnaya",
      },
    ],
  },

  // === ARKNIGHTS: ENDFIELD ===
  // [302] Eksplorasi Map Valley IV
  302: {
    bundleLink: {
      productId: 309,
      search: "Valley IV",
      label: "Exploration & Important Quest Endfield",
    },
    items: [
      {
        match: "main story chapter 1",
        targets: [
          { productId: 303, variantId: "ef-ch1-p1" },
          { productId: 303, variantId: "ef-ch1-p2" },
          { productId: 303, variantId: "ef-ch1-p3" },
          { productId: 303, variantId: "ef-ch1-p4" },
        ],
        openProductId: 303,
        openVariantIds: ["ef-ch1-p1", "ef-ch1-p2", "ef-ch1-p3", "ef-ch1-p4"],
      },
      {
        match: "cost of hope",
        targets: [
          { productId: 309, variantId: "ef-eq-costhope" },
          { productId: 309, variantId: "ef-eq-reconhq" },
        ],
        openProductId: 309,
        openVariantIds: ["ef-eq-costhope", "ef-eq-reconhq"],
        openSearch: "Valley IV",
      },
      {
        match: "quarry rescue",
        targets: [
          { productId: 309, variantId: "ef-eq-quarryrescue" },
          { productId: 309, variantId: "ef-eq-supercrane" },
        ],
        openProductId: 309,
        openVariantIds: ["ef-eq-quarryrescue", "ef-eq-supercrane"],
        openSearch: "Valley IV",
      },
      {
        match: "invisible glyphs",
        targets: [{ productId: 309, variantId: "ef-eq-glyphs" }],
        openProductId: 309,
        openVariantIds: ["ef-eq-glyphs"],
        openSearch: "Valley IV",
      },
    ],
  },

  // [306] Eksplorasi Map Wuling
  306: {
    bundleLink: {
      productId: 309,
      search: "Wuling",
      label: "Exploration & Important Quest Endfield",
    },
    items: [
      {
        match: "main story chapter 2",
        openProductId: 308,
        openLabel: "Pilih Process",
      },
      {
        match: "silent grove",
        targets: [
          { productId: 309, variantId: "ef-eq-silentgrove" },
          { productId: 309, variantId: "ef-eq-pillars" },
        ],
        openProductId: 309,
        openVariantIds: ["ef-eq-silentgrove", "ef-eq-pillars"],
        openSearch: "Wuling",
      },
      {
        match: "dreamscape of wind and snow",
        targets: [{ productId: 309, variantId: "ef-eq-dreamscape" }],
        openProductId: 309,
        openVariantIds: ["ef-eq-dreamscape"],
        openSearch: "Snowy Forest",
      },
      {
        match: "waffles to the rescue",
        targets: [{ productId: 309, variantId: "ef-eq-waffles" }],
        openProductId: 309,
        openVariantIds: ["ef-eq-waffles"],
        openSearch: "Old Dam",
      },
    ],
  },
};

export function findPrerequisiteItemLink(
  productId: number | undefined,
  label: string | undefined,
  detail: string
): PrerequisiteItemLink | null {
  if (!productId) return null;
  const config = PRODUCT_PREREQUISITE_LINKS[productId];
  if (!config) return null;
  const haystack = `${label || ""} ${detail}`.toLowerCase();
  return (
    config.items.find((entry) => haystack.includes(entry.match.toLowerCase())) ||
    null
  );
}
