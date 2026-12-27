"use client";

import { useEffect, useState } from "react";

export type Lang = "id" | "en";

export const LANG_STORAGE_KEY = "sn-lang";
export const LANG_EVENT = "sn-lang-change";

export function readStoredLang(): Lang {
  if (typeof window === "undefined") return "id";
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === "en" ? "en" : "id";
  } catch {
    return "id";
  }
}

export function setLang(next: Lang) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // mode privat / storage penuh
  }
  document.documentElement.lang = next;
  window.dispatchEvent(new CustomEvent<Lang>(LANG_EVENT, { detail: next }));
}

export function useLang() {
  const [lang, setLangState] = useState<Lang>("id");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const initial = readStoredLang();
    setLangState(initial);
    document.documentElement.lang = initial;
    setMounted(true);

    const onChange = (e: Event) => {
      const next = (e as CustomEvent<Lang>).detail;
      if (next === "id" || next === "en") setLangState(next);
    };
    window.addEventListener(LANG_EVENT, onChange);
    return () => window.removeEventListener(LANG_EVENT, onChange);
  }, []);

  const toggleLang = () => setLang(lang === "id" ? "en" : "id");

  return {
    lang,
    isEn: lang === "en",
    mounted,
    setLang,
    toggleLang,
  };
}

// ===== Kategori Layanan =====
const CATEGORY_EN: Record<string, string> = {
  "Semua Layanan": "All Services",
  "Semua Item": "All Items",
  "Rawat Akun": "Account Care",
  "Story & Quest": "Story & Quest",
  "Farming & Build": "Farming & Build",
  "Endgame Clear": "Endgame Clear",
  "Eksplorasi Map": "Map Exploration",
  "Paket Hemat": "Value Packs",
};

export function translateCategory(cat: string, lang: Lang): string {
  if (lang === "id") return cat;
  return CATEGORY_EN[cat] || cat;
}

// ===== Terjemahan Istilah In-Game (English -> Bahasa Indonesia klien game) =====
// Dipakai saat mode ID agar pemain dengan bahasa in-game Indonesia langsung mengenali judul misi/area/material.
const INGAME_EN_TO_ID: Array<[string, string]> = [
  // Arknights: Endfield — Area & Zona
  ["Originium Science Park", "Taman Sains Originium"],
  ["Science Park", "Taman Sains Originium"],
  ["Power Plateau", "Dataran Tinggi Daya"],
  ["Aburrey Quarry", "Tambang Batu Aburrey"],
  ["Valley Pass", "Terusan Lembah"],
  ["Valley IV", "Lembah IV"],
  ["The Hub", "Hub"],

  // Arknights: Endfield — Misi (sesuai terjemahan resmi klien Indonesia)
  ["Outpost: Reconstruction HQ", "Pos Depan: Mabes Rekonstruksi"],
  ["Outpost: Infra-Station", "Pos Depan: Stasiun Infrastruktur"],
  ["Depot Node", "Nodus Depot"],
  ["Beyond the World's Expanse", "Melampaui Bentang Dunia"],
  ["Quarry Rescue", "Penyelamatan di Tambang Batu"],
  ["Alluvial Cleaning", "Pembersihan Aluvium"],
  ["Explosive Rescue", "Ledakkan, Selamatkan"],
  ["Elevator Repairs", "Perbaikan Elevator"],
  ["A Brewing Storm", "Badai Mengancam"],
  ["OD Project: Refugee Camp", "Proyek PPD: Kamp Pengungsi"],
  ["Defense Construction", "Konstruksi Pertahanan"],
  ["Cog in the Wheel", "Kecil tapi Penting"],
  ["Rumors about Tech", "Rumor tentang Teknologi"],
  ["Invisible Glyphs", "Glif Tak Kasatmata"],
  ["Fix the Super Crane", "Perbaiki Derek Super"],
  ["Cost of Hope", "Harga Harapan"],
  ["Base Revisited", "Kembali ke Markas"],
  ["Elevated Rescue", "Penyelamatan di Ketinggian"],
  ["Insider Threat", "Ancaman dari Dalam"],
  ["Silent Grove", "Hutan Senyap"],
  ["Pillars of Destiny", "Pilar Takdir"],
  ["Rebuilding a Home", "Membangun Kembali Rumah"],
  ["The Old Man and the Tide", "Pria Tua dan Ombak"],
  ["Store by the Corner", "Toko di Sudut"],
  ["Sanitation Elite Series", "Seri Elit Sanitasi"],
  ["Repair Story", "Kisah Perbaikan"],
  ["Emergency Rescue", "Penyelamatan Darurat"],
  ["Antique Drone", "Drone Antik"],
  ["Tainted Water", "Air Tercemar"],
  ["Dusty Old Files", "Berkas Lama Berdebu"],
  ["Morale Booster", "Pembangkit Semangat"],
  ["Produce Industrial Explosives", "Produksi Peledak Industri"],
  ["Sluggish Escapade", "Petualangan Lamban"],
  ["Illusion", "Ilusi"],

  // Genshin Impact — Ore & Material umum (klien Indonesia)
  ["Magical Crystal Chunk", "Batu Kristal Ajaib"],
  ["White Iron Chunk", "Bongkahan Besi Putih"],
  ["Condessence Crystal", "Kristal Condessence"],
  ["Crystal Chunk", "Batu Kristal"],
  ["Amethyst Lump", "Bongkahan Amethyst"],
  ["Iron Chunk", "Bongkahan Besi"],
  ["Starsilver", "Perak Bintang"],

  // Genshin Impact — World Quest & Mode terkenal (klien Indonesia)
  ["Sacred Sakura Cleansing Ritual", "Ritual Pemurnian Sakura Suci"],
  ["The Moon-Bathed Deep", "Kedalaman Bermandikan Bulan"],
  ["Seirai Stormchasers", "Pemburu Badai Seirai"],
  ["Through the Mists", "Menembus Kabut"],
  ["The Chasm Delvers", "Penjelajah Chasm"],
  ["Golden Slumber", "Tidur Emas"],
  ["The Dirge of Bilqis", "Nyanyian Duka Bilqis"],
  ["Khvarena of Good and Evil", "Khvarena Kebaikan dan Kejahatan"],
  ["Canticles of Harmony", "Kidung Harmoni"],
  ["The Wild Fairy of Erinnyes", "Peri Liar Erinnyes"],
  ["Unfinished Comedy", "Komedi yang Belum Usai"],
  ["Ancient Colors", "Warna Kuno"],
  ["Orobashi's Legacy", "Warisan Orobashi"],
  ["Tatara Tales", "Kisah Tatara"],
  ["In the Mountains", "Di Pegunungan"],
  ["Imaginarium Theater", "Teater Imaginarium"],
];

// Urutkan dari frasa terpanjang agar tidak terjadi partial replace yang salah
const INGAME_EN_TO_ID_SORTED = [...INGAME_EN_TO_ID].sort(
  (a, b) => b[0].length - a[0].length
);

function applyReplacements(text: string, pairs: Array<[string | RegExp, string]>): string {
  let out = text;
  for (const [from, to] of pairs) {
    if (typeof from === "string") {
      if (out.includes(from)) out = out.split(from).join(to);
    } else {
      out = out.replace(from, to);
    }
  }
  return out;
}

export function localizeGameTermsToId(text: string): string {
  let out = text;
  for (const [en, id] of INGAME_EN_TO_ID_SORTED) {
    if (out.includes(en)) {
      out = out.split(en).join(id);
    }
  }
  return out;
}

// ===== Nama Produk =====
const PRODUCT_NAME_EN_PAIRS: Array<[string | RegExp, string]> = [
  [/^Rawat Akun\s+/i, "Account Care — "],
  [/^Eksplorasi Map\s+/i, "Map Exploration — "],
  [/^Diskon Spesial Crystal Core$/i, "Crystal Core Value Pack"],
  [/^Joki Habiskan Resin$/i, "Resin Burn Service"],
  [/^Joki Mancing\s+/i, "Fishing Service — "],
  [/^Quest Archon\s+/i, "Archon Quest — "],
  [/^Story Quest Karakter$/i, "Character Story Quest"],
  [/^Hangout Quest \(Full Ending\)$/i, "Hangout Event (All Endings)"],
  [/^World Quest Genshin Impact$/i, "Genshin Impact World Quests"],
  [/^Quest Prasyarat Eksplorasi 100%$/i, "100% Exploration Prerequisite Quests"],
  [/^Companion Story Karakter$/i, "Character Companion Story"],
  [/^Joki Oculi & Offering$/i, "Oculi & Offering Collection"],
  [/^Joki Aurylene & Datalogger Endfield$/i, "Aurylene & Datalogger Collection"],
  [/^Build 1 Karakter \+ Farming Relic$/i, "1 Character Build + Relic Farming"],
  [/^Paket Combo Rawat \+ All Endgame$/i, "Account Care + All Endgame Combo"],
  [/^Eksplorasi Chest & Collectible HSR$/i, "HSR Chest & Collectible Exploration"],
  [/^Exploration & Important Quest Endfield$/i, "Endfield Exploration & Important Quests"],
  [/^Side Mission Arknights: Endfield$/i, "Arknights: Endfield Side Missions"],
  [/^Operator Story Arknights: Endfield$/i, "Arknights: Endfield Operator Stories"],
  [/^Exploration Quest Wuthering Waves$/i, "Wuthering Waves Exploration Quests"],
  [/^Side Quest Wuthering Waves$/i, "Wuthering Waves Side Quests"],
];

export function translateProductName(name: string, lang: Lang): string {
  if (lang === "en") {
    return applyReplacements(name, PRODUCT_NAME_EN_PAIRS);
  }
  return localizeGameTermsToId(name);
}

// ===== Label Varian & Badge =====
const VARIANT_EN_PAIRS: Array<[string | RegExp, string]> = [
  [/Harian \(1 Hari\)/g, "Daily (1 Day)"],
  [/Mingguan \(7 Hari\)/g, "Weekly (7 Days)"],
  [/Premium Bulanan \(30 Hari\)/g, "Premium Monthly (30 Days)"],
  [/Bulanan PLUS \(30 Hari\)/g, "Monthly PLUS (30 Days)"],
  [/Bulanan \(30 Hari\)/g, "Monthly (30 Days)"],
  [/\(Full Syarat\)/g, "(All Prerequisites)"],
  [/\(Full 7 Pulau\)/g, "(All 7 Islands)"],
  [/\(Full 4 Hari\)/g, "(Full 4 Days)"],
  [/\(Full 7 Hari\)/g, "(Full 7 Days)"],
  [/\(Full 4 Zona:/g, "(All 4 Zones:"],
  [/\(Tulis di Catatan\)/g, "(Write in Notes)"],
  [/Per 1 Misi/g, "Per 1 Mission"],
  [/Lainnya/g, "Other"],
  [/Semua Zona/g, "All Zones"],
  [/Semua Area/g, "All Areas"],
  [/\(Quest Biru\)/g, "(Blue Quest)"],
  [/\(Quest Hijau\)/g, "(Green Quest)"],
];

const BADGE_EN: Record<string, string> = {
  "Populer": "Popular",
  "Terlaris": "Best Seller",
  "Hemat": "Best Value",
  "Diskon Spesial": "Special Deal",
  "Lengkap": "Complete",
  "All-In": "All-In",
  "Max 2 Slot": "Max 2 Slots",
};

export function translateVariantLabel(label: string, lang: Lang): string {
  if (lang === "en") {
    return applyReplacements(label, VARIANT_EN_PAIRS);
  }
  return localizeGameTermsToId(label);
}

export function translateBadge(badge: string | undefined, lang: Lang): string | undefined {
  if (!badge) return undefined;
  if (lang === "id") return badge;
  return BADGE_EN[badge] || badge;
}

export function translateEstimatedTime(est: string | undefined, lang: Lang): string {
  if (!est) return "";
  if (lang === "id") return est;
  return est
    .replace(/\bHari\b/g, "Days")
    .replace(/\bJam\b/g, "Hrs")
    .replace(/\bMenit\b/g, "Min");
}

export function translateUnitLabel(unit: string | undefined, lang: Lang): string {
  if (!unit) return "Item";
  if (lang === "id") return unit;
  const map: Record<string, string> = {
    Item: "Item",
    Resin: "Resin",
    Level: "Level",
    Misi: "Mission",
    Quest: "Quest",
    Hari: "Day",
  };
  return map[unit] || unit;
}

// ===== Deskripsi Varian & Keterangan =====
const DETAIL_EN_PAIRS: Array<[string | RegExp, string]> = [
  [/Untuk 100%, syarat wajib sudah selesai World Quest berikut:/g, "Required World Quests for 100%:"],
  [/Untuk 100%, syarat wajib sudah selesai Quest pembuka berikut:/g, "Required Prerequisite Quests for 100%:"],
  [/Explore Only 100% \(Tanpa World Quest — 100% manual tanpa cheat, bisa centang beberapa area sekaligus\)\./g, "Explore Only 100% (No World Quests — 100% manual, multi-area selection supported)."],
  [/Explore Only 100% \(Tanpa World Quest — 100% manual tanpa cheat, bisa centang beberapa pulau sekaligus\)\./g, "Explore Only 100% (No World Quests — 100% manual, multi-island selection supported)."],
  [/Catatan:\s*Ver\. 7\.1 & Ver\. 7\.3 tidak menambah area map baru\./g, "Note: Ver. 7.1 & Ver. 7.3 did not add new map areas."],
  [/100% manual tanpa cheat sama sekali\./g, "100% manual gameplay, strictly no cheats."],
  [/100% dikerjakan manual tanpa cheat/g, "100% manual gameplay, no cheats"],
  [/100% manual tanpa cheat/g, "100% manual, no cheats"],
  [/Semua Area Ver\. 7\.0 \(Syarat Gadget\)/g, "All Ver. 7.0 Areas (Gadget Requirement)"],
  [/\(untuk membuka Eye of Graeae\)/g, "(unlocks Eye of Graeae)"],
  [/\(pembuka Shadow Realm\)/g, "(unlocks Shadow Realm)"],
  [/\(pembuka puncak & Frostbearing Tree\)/g, "(unlocks summit & Frostbearing Tree)"],
  [/\(pembuka area & mekanisme Whitenight\/Evernight\)/g, "(unlocks area & Whitenight/Evernight mechanism)"],
  [/\(termasuk Port Belovodye\)/g, "(including Port Belovodye)"],
  [/Estimasi speedrun ± /g, "Est. speedrun ~"],
  [/(\d+)\s*jam\s*(\d+)\s*menit/g, "$1h $2m"],
  [/(\d+)\s*jam/g, "$1 hr"],
  [/(\d+)\s*menit/g, "$1 min"],
  [/Pilih paket Harian, Mingguan, atau Bulanan sesuai kebutuhan\./g, "Choose Daily, Weekly, or Monthly care plan to fit your needs."],
  [/Pilih paket Harian, Mingguan, atau Bulanan\./g, "Choose Daily, Weekly, or Monthly plan."],
  [/Pilih paket Progress Harian, Mingguan, Bulanan, atau Bulanan PLUS sesuai kebutuhan\./g, "Choose Daily, Weekly, Monthly, or Monthly PLUS care plan."],
  [/Laporan Screenshot Progres Berkala/g, "Periodic Progress Screenshot Reports"],
  [/Daily Commission \+ Klaim Katheryne/g, "Daily Commissions + Claim Katheryne"],
  [/Habiskan 160–200 Original Resin \(Bebas Request\)/g, "Spend 160–200 Original Resin (Custom Request)"],
  [/Habiskan Stamina \/ Sanity Harian \(Bebas Request\)/g, "Spend Daily Stamina / Sanity (Custom Request)"],
  [/Expedition Harian & Daily Battle Pass/g, "Daily Expeditions & Daily Battle Pass"],
  [/Clear Semua Event Terbatas Patch Aktif/g, "Clear All Limited Events in Active Patch"],
  [/Event Terbatas & Eksplorasi Map/g, "Limited Events & Map Exploration"],
  [/Semua Event Terbatas/g, "All Limited Events"],
  [/Eksplorasi Map dicicil tiap hari/g, "Daily Gradual Map Exploration"],
  [/Eksplorasi Map Dicicil Tiap Hari/g, "Daily Gradual Map Exploration"],
  [/Semua Event Dikerjakan Selama 30 Hari/g, "All Events Cleared for 30 Days"],
  [/Jasa habiskan Fragile Resin, Transient Resin, atau Condensed Resin \(Rp 1\.000 per biji\)\./g, "Burn Fragile, Transient, or Condensed Resin (Rp 1.000 each)."],
  [/Bebas request Domain Artefak, Talent, Weapon Material, Ley Line, atau Boss \(tulis di Catatan Request\)\./g, "Custom request: Artifact, Talent, Weapon Domain, Ley Line, or Boss (write in Order Notes)."],
  [/Farming Crystal Core manual 100% aman tanpa cheat\./g, "100% manual & safe Crystal Core farming, zero cheats."],
  [/Pilih jumlah 100, 500, atau 1K Crystal Core dengan harga diskon spesial\./g, "Choose 100, 500, or 1K Crystal Cores at special bundle pricing."],
  [/Pengerjaan penuh 1 Operator Story, termasuk chest & reward di dalam misi\./g, "Full completion of 1 Operator Story including in-mission chests & rewards."],
  [/Harga tetap Rp 12\.000 per Operator — bisa pilih beberapa sekaligus\./g, "Fixed Rp 12.000 per Operator — multi-select supported."],
  [/Paket seluruh quest syarat wajib agar map bisa tembus 100% tanpa mentok di 90-an%\./g, "Complete prerequisite quest bundle required to unlock 100% map exploration without getting stuck at ~90%."],
  [/Sudah dikelompokkan per region\/patch sesuai harga normal — tinggal centang region yang ingin dieksplor\./g, "Grouped cleanly by region/patch at standard rates — just check the regions you need."],
  [/Klik varian untuk melihat daftar quest yang termasuk\./g, "Click any option to see all included quests."],
  [/Pengerjaan penuh World Quest Genshin Impact \(Mondstadt s\.d\. Snezhnaya\), termasuk pembukaan area, gadget, dan chest di dalam quest\./g, "Full Genshin Impact World Quest completion (Mondstadt to Snezhnaya), including area unlocks, gadgets & quest chests."],
  [/Cocok untuk memenuhi syarat sebelum order Eksplorasi Map 100%\./g, "Ideal for completing prerequisites before ordering 100% Map Exploration."],
  [/Bisa pilih beberapa seri sekaligus — gunakan kolom pencarian untuk mencari nama quest atau region\./g, "Multi-select supported — use the search bar to find any quest or region."],
  [/order terpisah jika Stormterror's Lair belum buka/g, "order separately if Stormterror's Lair is not unlocked yet"],
  [/Quest area Ver\. 7\.0 & Archon Quest Snezhnaya Act 1–2/g, "Ver. 7.0 area quests & Snezhnaya Archon Quest Act 1–2"],
  [/Archon Quest Snezhnaya Act 1–2 & Quest Ver\. 7\.2/g, "Snezhnaya Archon Quest Act 1–2 & Ver. 7.2 Quests"],
];

export function translateDetailText(text: string | undefined, lang: Lang): string {
  if (!text) return "";
  if (lang === "en") {
    return applyReplacements(text, DETAIL_EN_PAIRS);
  }
  return localizeGameTermsToId(text);
}

// ===== Pencarian 2 Bahasa (ID & EN sekaligus) =====
export function matchesBilingualQuery(raw: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (raw.toLowerCase().includes(q)) return true;
  if (localizeGameTermsToId(raw).toLowerCase().includes(q)) return true;
  if (applyReplacements(raw, PRODUCT_NAME_EN_PAIRS).toLowerCase().includes(q)) return true;
  if (applyReplacements(raw, VARIANT_EN_PAIRS).toLowerCase().includes(q)) return true;
  const catEn = CATEGORY_EN[raw];
  if (catEn && catEn.toLowerCase().includes(q)) return true;
  return false;
}
