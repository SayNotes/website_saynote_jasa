"use client";

import React, { useState } from "react";
import {
  Check,
  X,
  Plus,
  Trash,
  Eye,
  ListChecks,
  TextAlignLeft,
  Sparkle,
  ShoppingCart,
} from "@phosphor-icons/react/dist/ssr";
import AppImage from "@/components/Elements/AppImage";
import type { GameTitle, ProductVariant } from "@/data/products";
import type { OrderStatus, StoreOrder } from "@/store/ReduxProvider";

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Math.round(Number(num) || 0));

const RAWAT_TEMPLATES: Record<GameTitle, string> = {
  "Genshin Impact":
    "✔️ 4 Daily Commission + Klaim Katheryne\n✔️ Habiskan 160–200 Original Resin (Bebas Request)\n✔️ Expedition Harian & Daily Battle Pass\n✔️ Weekly Boss & Weekly Battle Pass\n❌ Spiral Abyss / Imaginarium Theater\n❌ Eksplorasi Map & Quest Tambahan",
  "Wuthering Waves":
    "✔️ 100 Point Harian\n✔️ Daily Battle Pass\n✔️ Weekly Battle Pass\n✔️ 240 Waveplate — Bebas Request\n✔️ Fantasies of the Thousand Gateways\n❌ Explore Map dicicil tiap hari\n❌ Semua Feature Event selama durasi rawat akun",
  "Arknights: Endfield":
    "✔️ Daily Protocol Mission & Login Harian\n✔️ Habiskan Stamina / Sanity Harian (Bebas Request)\n✔️ Optimasi & Klaim Produksi AIC Factory\n✔️ Weekly Mission & Target Mingguan\n❌ Clear Event Terbatas & Eksplorasi Zona",
  "Honkai Star Rail":
    "✔️ Daily Training Penuh (500 Poin)\n✔️ Habiskan 240 Trailblaze Power (Bebas Request)\n✔️ Divergent / Simulated Universe Mingguan\n✔️ Klaim Nameless Honor & Assignment\n❌ Full Clear MoC / Pure Fiction / AS",
};

interface ChecklistRow {
  kind: "yes" | "no" | "plain";
  text: string;
}

function parseLinesToRows(raw: string): ChecklistRow[] {
  if (!raw.trim()) return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith("✔️")) {
        return { kind: "yes" as const, text: line.replace(/^✔️\s*/, "") };
      }
      if (line.startsWith("❌")) {
        return { kind: "no" as const, text: line.replace(/^❌\s*/, "") };
      }
      return { kind: "plain" as const, text: line.replace(/^[•-]\s*/, "") };
    });
}

function serializeRowsToText(rows: ChecklistRow[]): string {
  return rows
    .map((r) => {
      const clean = r.text.trim();
      if (!clean) return "";
      if (r.kind === "yes") return `✔️ ${clean}`;
      if (r.kind === "no") return `❌ ${clean}`;
      return `• ${clean}`;
    })
    .filter(Boolean)
    .join("\n");
}

function renderStorefrontPreviewLines(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return (
      <p className="text-xs text-zinc-500 italic">
        Belum ada catatan / checklist. Tambahkan poin di atas untuk melihat preview.
      </p>
    );
  }
  const hasChecklist = lines.some(
    (l) => l.startsWith("✔️") || l.startsWith("❌")
  );
  if (!hasChecklist) {
    return (
      <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
        {text}
      </p>
    );
  }

  return (
    <ul className="space-y-1.5">
      {lines.map((line, i) => {
        const isYes = line.startsWith("✔️");
        const isNo = line.startsWith("❌");
        const clean = line.replace(/^(✔️|❌|•)\s*/, "");
        return (
          <li
            key={i}
            className={`flex items-start gap-2 text-xs leading-snug ${
              isNo
                ? "text-zinc-500 line-through decoration-zinc-700"
                : "text-zinc-200"
            }`}
          >
            {isYes ? (
              <Check
                className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5"
                weight="bold"
              />
            ) : isNo ? (
              <X
                className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0 mt-0.5"
                weight="bold"
              />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 mt-1.5 flex-shrink-0" />
            )}
            <span>{clean}</span>
          </li>
        );
      })}
    </ul>
  );
}

/* ============================================================================
 * 1. SIDE PANEL EDITOR & LIVE PREVIEW UNTUK MODAL TAMBAH / EDIT LAYANAN JOKI
 * ============================================================================ */
interface ProductNotesSidePanelProps {
  mode: "variant" | "detail";
  game: GameTitle;
  productName: string;
  variant?: ProductVariant;
  variantIndex?: number;
  value: string;
  onChange: (nextVal: string) => void;
  onClose: () => void;
}

export const ProductNotesSidePanel: React.FC<ProductNotesSidePanelProps> = ({
  mode,
  game,
  productName,
  variant,
  variantIndex,
  value,
  onChange,
  onClose,
}) => {
  const [editorTab, setEditorTab] = useState<"checklist" | "raw">(
    mode === "variant" ? "checklist" : "raw"
  );

  const rows = parseLinesToRows(value);

  const updateRow = (idx: number, patch: Partial<ChecklistRow>) => {
    const next = rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange(serializeRowsToText(next));
  };

  const toggleRowKind = (idx: number) => {
    const cur = rows[idx];
    const nextKind: ChecklistRow["kind"] =
      cur.kind === "yes" ? "no" : "yes";
    updateRow(idx, { kind: nextKind });
  };

  const addRow = (kind: "yes" | "no") => {
    const prefix = kind === "yes" ? "✔️ " : "❌ ";
    const nextText = value.trim() ? `${value.trim()}\n${prefix}Poin baru` : `${prefix}Poin baru`;
    onChange(nextText);
  };

  const removeRow = (idx: number) => {
    const next = rows.filter((_, i) => i !== idx);
    onChange(serializeRowsToText(next));
  };

  const insertPrefixInRaw = (prefix: string) => {
    const nextText = value.trim() ? `${value.trim()}\n${prefix} ` : `${prefix} `;
    onChange(nextText);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="bg-[#121215] border border-zinc-800 rounded-xl w-full lg:w-[430px] max-h-[90vh] flex flex-col shadow-2xl overflow-hidden flex-shrink-0"
    >
      {/* Header Panel Samping */}
      <div className="px-5 py-4 border-b border-zinc-800 flex items-start justify-between gap-3 flex-none bg-zinc-950/60">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-emerald-400 font-poppins-semi">
            {mode === "variant"
              ? `Editor Catatan Varian #${(variantIndex ?? 0) + 1}`
              : "Editor Detail Rincian Joki"}
          </p>
          <h4 className="text-sm font-poppins-semi text-white truncate mt-0.5">
            {mode === "variant"
              ? variant?.label || "Varian Tanpa Nama"
              : productName || "Layanan Joki"}
          </h4>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex-shrink-0"
          aria-label="Tutup panel editor"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Konten Scrollable: Editor + Live Preview */}
      <div className="p-5 overflow-y-auto space-y-4 flex-1">
        {/* Switcher Mode Checklist vs Teks Bebas */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-lg bg-zinc-950 border border-zinc-800">
            <button
              type="button"
              onClick={() => setEditorTab("checklist")}
              className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded-md text-xs font-poppins-medium transition-colors ${
                editorTab === "checklist"
                  ? "bg-zinc-100 text-zinc-950 font-poppins-semi"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Checklist</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorTab("raw")}
              className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded-md text-xs font-poppins-medium transition-colors ${
                editorTab === "raw"
                  ? "bg-zinc-100 text-zinc-950 font-poppins-semi"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <TextAlignLeft className="w-3.5 h-3.5" />
              <span>Teks Bebas</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onChange(RAWAT_TEMPLATES[game] || RAWAT_TEMPLATES["Genshin Impact"])}
            className="inline-flex items-center gap-1 px-2.5 h-7 rounded-md bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-[11px] text-zinc-200 font-poppins-medium transition-colors"
            title={`Isi template checklist Rawat Akun ${game}`}
          >
            <Sparkle className="w-3.5 h-3.5 text-amber-400" />
            <span>Template {game.split(" ")[0]}</span>
          </button>
        </div>

        {/* Area Editor */}
        {editorTab === "checklist" ? (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => addRow("yes")}
                className="flex-1 h-8 rounded-md bg-emerald-500/15 border border-emerald-500/35 hover:bg-emerald-500/25 text-emerald-300 text-xs font-poppins-medium inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Check className="w-3.5 h-3.5" weight="bold" />
                <span>Tambah Poin Termasuk</span>
              </button>
              <button
                type="button"
                onClick={() => addRow("no")}
                className="flex-1 h-8 rounded-md bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-zinc-300 text-xs font-poppins-medium inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <X className="w-3.5 h-3.5" weight="bold" />
                <span>Tambah Tidak Termasuk</span>
              </button>
            </div>

            {rows.length === 0 ? (
              <div className="p-4 rounded-lg bg-zinc-950 border border-dashed border-zinc-800 text-center space-y-1.5">
                <p className="text-xs text-zinc-400">
                  Belum ada poin checklist pada {mode === "variant" ? "varian ini" : "layanan ini"}.
                </p>
                <p className="text-[11px] text-zinc-500">
                  Klik tombol di atas atau pakai Template {game.split(" ")[0]}.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {rows.map((row, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-800 rounded-md p-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleRowKind(idx)}
                      className={`w-7 h-7 rounded flex items-center justify-center flex-shrink-0 border transition-colors ${
                        row.kind === "yes"
                          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                          : row.kind === "no"
                          ? "bg-zinc-900 border-zinc-700 text-zinc-500"
                          : "bg-zinc-900 border-zinc-800 text-zinc-300"
                      }`}
                      title="Klik untuk ganti ✔️ ↔ ❌"
                    >
                      {row.kind === "yes" ? (
                        <Check className="w-3.5 h-3.5" weight="bold" />
                      ) : row.kind === "no" ? (
                        <X className="w-3.5 h-3.5" weight="bold" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <input
                      type="text"
                      value={row.text}
                      onChange={(e) => updateRow(idx, { text: e.target.value })}
                      placeholder="Tulis rincian benefit..."
                      className="flex-1 min-w-0 h-7 px-2 bg-transparent text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      className="w-7 h-7 rounded text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center flex-shrink-0 transition-colors"
                      title="Hapus baris"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => insertPrefixInRaw("✔️")}
                className="px-2 h-7 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-poppins-medium"
              >
                + Baris ✔️
              </button>
              <button
                type="button"
                onClick={() => insertPrefixInRaw("❌")}
                className="px-2 h-7 rounded bg-zinc-900 border border-zinc-700 text-zinc-300 text-[11px] font-poppins-medium"
              >
                + Baris ❌
              </button>
              <button
                type="button"
                onClick={() => insertPrefixInRaw("•")}
                className="px-2 h-7 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 text-[11px] font-poppins-medium"
              >
                + Bullet •
              </button>
            </div>
            <textarea
              rows={7}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={
                "✔️ 100 Point Harian\n✔️ Daily Battle Pass\n❌ Explore Map dicicil tiap hari"
              }
              className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 leading-relaxed placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 resize-y"
            />
          </div>
        )}

        {/* LIVE PREVIEW TAMPILAN PEMBELI */}
        <div className="pt-3 border-t border-zinc-800 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-zinc-400 font-poppins-medium">
            <Eye className="w-3.5 h-3.5 text-zinc-300" />
            <span>Preview Penuh (Tampilan Pembeli)</span>
          </div>

          {mode === "variant" && variant ? (
            <div className="rounded-lg border border-zinc-200 bg-zinc-900 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-4 h-4 rounded-full bg-zinc-100 text-zinc-950 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3" weight="bold" />
                  </span>
                  <span className="text-sm font-poppins-medium text-white truncate">
                    {variant.label || "Nama Paket"}
                  </span>
                  {variant.badge && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-poppins-medium flex-shrink-0">
                      {variant.badge}
                    </span>
                  )}
                </div>
                <span className="text-sm font-poppins-semi text-zinc-100 tabular-nums flex-shrink-0">
                  {variant.maxPrice && variant.maxPrice > variant.price
                    ? `${formatIDR(variant.price)} – ${formatIDR(variant.maxPrice)}`
                    : formatIDR(variant.price || 0)}
                </span>
              </div>
              <div className="pt-2 border-t border-zinc-800">
                {renderStorefrontPreviewLines(value)}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3.5">
              {renderStorefrontPreviewLines(value)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. SIDE PANEL EDITOR CATATAN & PREVIEW /cek-order UNTUK MODAL KELOLA ORDER
 * ============================================================================ */
interface OrderNotesSidePanelProps {
  order: StoreOrder;
  status: OrderStatus;
  workerName: string;
  deadline: string;
  progressNote: string;
  onChangeNote: (val: string) => void;
}

const ORDER_STAGES: Array<{ key: OrderStatus; label: string }> = [
  { key: "WaitingPayment", label: "Bayar" },
  { key: "Queued", label: "Antrian" },
  { key: "InProgress", label: "Dikerjakan" },
  { key: "Completed", label: "Selesai" },
];

const QUICK_ORDER_NOTES = [
  "Daily hari ini selesai lancar & stamina habis sesuai request.",
  "Masuk antrian, mulai login sesuai jam aman malam ini.",
  "Pengerjaan selesai 100% bersih, bukti screenshot sudah diunggah.",
];

export const OrderNotesSidePanel: React.FC<OrderNotesSidePanelProps> = ({
  order,
  status,
  workerName,
  deadline,
  progressNote,
  onChangeNote,
}) => {
  const stageIdx = ORDER_STAGES.findIndex((s) => s.key === status);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="bg-[#121215] border border-zinc-800 rounded-xl w-full lg:w-[410px] max-h-[90vh] flex flex-col shadow-2xl overflow-hidden flex-shrink-0"
    >
      <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-950/60 flex-none">
        <p className="text-[11px] uppercase tracking-wider text-emerald-400 font-poppins-semi">
          Editor Catatan & Live Preview
        </p>
        <h4 className="text-sm font-poppins-semi text-white mt-0.5">
          Tampilan Pelanggan di /cek-order
        </h4>
      </div>

      <div className="p-5 overflow-y-auto space-y-4 flex-1">
        <div className="space-y-2">
          <label className="block text-xs text-zinc-300 font-poppins-medium">
            Catatan Update Harian (Lega)
          </label>
          <textarea
            rows={5}
            value={progressNote}
            onChange={(e) => onChangeNote(e.target.value)}
            placeholder="Tulis update pengerjaan harian yang jelas untuk pelanggan..."
            className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 leading-relaxed placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 resize-y"
          />
          <div className="flex flex-wrap gap-1.5">
            {QUICK_ORDER_NOTES.map((tpl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onChangeNote(tpl)}
                className="text-[11px] px-2 py-1 rounded bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-300 hover:text-white text-left transition-colors"
              >
                + {tpl.slice(0, 34)}...
              </button>
            ))}
          </div>
        </div>

        {/* Live Preview Kartu Tracking */}
        <div className="pt-3 border-t border-zinc-800 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-zinc-400 font-poppins-medium">
            <Eye className="w-3.5 h-3.5 text-zinc-300" />
            <span>Preview Kartu Tracking</span>
          </div>

          <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-3.5 space-y-3">
            <div>
              <p className="text-[11px] text-orange-400 font-poppins-semi tabular-nums">
                {order.id} / {order.game}
              </p>
              <p className="text-xs font-poppins-semi text-white mt-0.5">
                {order.item}
              </p>
            </div>

            {status !== "Cancelled" ? (
              <div className="grid grid-cols-4 gap-1">
                {ORDER_STAGES.map((st, idx) => {
                  const done = stageIdx >= idx;
                  return (
                    <div
                      key={st.key}
                      className={`text-center py-1 rounded text-[10px] font-poppins-medium border ${
                        done
                          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                          : "bg-zinc-900 border-zinc-800 text-zinc-500"
                      }`}
                    >
                      {idx + 1}. {st.label}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded px-2.5 py-1.5">
                Pesanan Dibatalkan
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-[#121215] border border-zinc-800/80 rounded p-2">
                <span className="text-zinc-500 block">Penjoki</span>
                <span className="text-zinc-100 font-poppins-medium">
                  {workerName || "Menunggu"}
                </span>
              </div>
              <div className="bg-[#121215] border border-zinc-800/80 rounded p-2">
                <span className="text-zinc-500 block">Estimasi / Target</span>
                <span className="text-zinc-100 font-poppins-medium">
                  {deadline || "Sesuai jadwal"}
                </span>
              </div>
            </div>

            <div className="bg-[#121215] border border-zinc-800/80 rounded p-2.5">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 block mb-1">
                Update Terbaru dari Penjoki
              </span>
              <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-line">
                {progressNote.trim() || "Belum ada catatan update."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. SIDE PANEL LIVE PREVIEW 16:9 UNTUK MODAL TAMBAH / EDIT BANNER CAROUSEL
 * ============================================================================ */
interface BannerPreviewSidePanelProps {
  name: string;
  subtitle: string;
  tag: string;
  price: string;
  image: string;
  onChangeSubtitle: (val: string) => void;
}

export const BannerPreviewSidePanel: React.FC<BannerPreviewSidePanelProps> = ({
  name,
  subtitle,
  tag,
  price,
  image,
  onChangeSubtitle,
}) => {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="bg-[#121215] border border-zinc-800 rounded-xl w-full lg:w-[440px] max-h-[90vh] flex flex-col shadow-2xl overflow-hidden flex-shrink-0"
    >
      <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-950/60 flex-none">
        <p className="text-[11px] uppercase tracking-wider text-emerald-400 font-poppins-semi">
          Live Preview 16:9
        </p>
        <h4 className="text-sm font-poppins-semi text-white mt-0.5">
          Tampilan Banner di Beranda
        </h4>
      </div>

      <div className="p-5 overflow-y-auto space-y-4 flex-1">
        <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-zinc-800 bg-[#0b0c10]">
          <AppImage
            src={image || "/images/banner-genshin.jpg"}
            alt={name || "Preview Banner"}
            fill
            sizes="420px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090b]/90 via-[#09090b]/45 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/85 via-transparent to-transparent" />

          <div className="relative z-10 h-full flex flex-col justify-between p-4 max-w-[78%]">
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-black/60 backdrop-blur-md border border-white/15 text-[10px] font-poppins-medium text-zinc-100">
                {tag || "Promo Joki"}
              </span>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-poppins-semi text-white leading-tight line-clamp-2">
                {name || "Judul Banner Layanan"}
              </h3>
              <p className="text-[11px] text-zinc-200/90 line-clamp-2 leading-relaxed">
                {subtitle || "Deskripsi singkat layanan joki tampil di sini..."}
              </p>
              <div className="flex items-center gap-2.5 pt-1">
                <span className="text-sm font-poppins-semi text-white tabular-nums">
                  {formatIDR(Number(price) || 0)}
                </span>
                <span className="h-7 px-3 rounded bg-zinc-100 text-zinc-950 text-[11px] font-poppins-semi inline-flex items-center gap-1">
                  <ShoppingCart className="w-3 h-3" />
                  <span>Tambah ke Keranjang</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs text-zinc-300 font-poppins-medium">
            Edit Deskripsi Banner (Lega)
          </label>
          <textarea
            rows={4}
            value={subtitle}
            onChange={(e) => onChangeSubtitle(e.target.value)}
            placeholder="Tulis deskripsi singkat layanan yang menarik untuk tampil di banner..."
            className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 leading-relaxed placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 resize-y"
          />
        </div>
      </div>
    </div>
  );
};
