"use client";

import React, { useMemo, useState } from "react";
import { CaretDown } from "@phosphor-icons/react/dist/ssr";
import type { StoreOrder } from "@/store/ReduxProvider";

export interface ParsedOrderItem {
  fullName: string;
  groupName: string;
  variantLabel?: string;
  qty: number;
  price?: number;
}

export interface OrderItemGroup {
  name: string;
  items: ParsedOrderItem[];
  totalPrice: number;
  hasPrice: boolean;
}

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Math.round(Number(num) || 0));

const splitNameAndVariant = (
  rawName: string
): { groupName: string; variantLabel?: string } => {
  const clean = rawName.trim();
  const emIdx = clean.indexOf(" — ");
  if (emIdx > 0) {
    return {
      groupName: clean.slice(0, emIdx).trim(),
      variantLabel: clean.slice(emIdx + 3).trim(),
    };
  }
  return { groupName: clean };
};

/** Fallback pemecah item_summary (koma) yang tetap aman terhadap koma di dalam judul quest */
const smartSplitSummary = (summary: string): string[] => {
  const rawParts = (summary || "")
    .split(/,\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (rawParts.length <= 1) return rawParts;

  const merged: string[] = [];
  for (const part of rawParts) {
    const prev = merged[merged.length - 1];
    const openParens = prev
      ? (prev.match(/\(/g)?.length || 0) - (prev.match(/\)/g)?.length || 0)
      : 0;
    const looksLikeContinuation =
      Boolean(prev) &&
      (openParens > 0 ||
        /^[a-z]/.test(part) ||
        (!part.includes(" — ") &&
          prev.includes(" — ") &&
          /^(and|the|of|in|to|for|with|or|Prelude|Flux|Chronicles)/i.test(part)));

    if (looksLikeContinuation) {
      merged[merged.length - 1] = `${prev}, ${part}`;
    } else {
      merged.push(part);
    }
  }
  return merged;
};

export function parseOrderItems(order: Pick<StoreOrder, "item" | "itemsDetail">): {
  items: ParsedOrderItem[];
  groups: OrderItemGroup[];
  title: string;
  shortLabel: string;
  totalCount: number;
} {
  let items: ParsedOrderItem[] = [];

  if (order.itemsDetail && order.itemsDetail.length > 0) {
    items = order.itemsDetail.map((it) => {
      const { groupName, variantLabel } = splitNameAndVariant(it.name || "");
      return {
        fullName: it.name || "",
        groupName,
        variantLabel,
        qty: Math.max(1, Number(it.qty) || 1),
        price: Number(it.price) > 0 ? Number(it.price) : undefined,
      };
    });
  } else {
    items = smartSplitSummary(order.item).map((raw) => {
      const qtyMatch = raw.match(/^(.*?)\s*\(x(\d+)\)$/i);
      const cleanName = qtyMatch ? qtyMatch[1].trim() : raw;
      const qty = qtyMatch ? Math.max(1, Number(qtyMatch[2]) || 1) : 1;
      const { groupName, variantLabel } = splitNameAndVariant(cleanName);
      return {
        fullName: cleanName,
        groupName,
        variantLabel,
        qty,
      };
    });
  }

  const groupMap = new Map<string, OrderItemGroup>();
  for (const it of items) {
    const existing = groupMap.get(it.groupName);
    const lineTotal = typeof it.price === "number" ? it.price * it.qty : 0;
    if (existing) {
      existing.items.push(it);
      existing.totalPrice += lineTotal;
      if (typeof it.price === "number") existing.hasPrice = true;
    } else {
      groupMap.set(it.groupName, {
        name: it.groupName,
        items: [it],
        totalPrice: lineTotal,
        hasPrice: typeof it.price === "number",
      });
    }
  }

  const groups = Array.from(groupMap.values());
  const totalCount = items.length;

  let title = order.item || "Pesanan Joki";
  if (totalCount === 1) {
    const only = items[0];
    title = only.qty > 1 ? `${only.fullName} (×${only.qty})` : only.fullName;
  } else if (groups.length === 1) {
    title = groups[0].name;
  } else if (groups.length === 2) {
    title = `${groups[0].name} & ${groups[1].name}`;
  } else if (groups.length === 3) {
    title = `${groups[0].name}, ${groups[1].name} & ${groups[2].name}`;
  } else if (groups.length > 3) {
    title = `${groups[0].name}, ${groups[1].name} +${groups.length - 2} paket lain`;
  }

  const shortLabel =
    totalCount > 1 ? `${title} (${totalCount} layanan)` : title;

  return { items, groups, title, shortLabel, totalCount };
}

interface OrderItemsListProps {
  order: Pick<StoreOrder, "item" | "itemsDetail">;
  compact?: boolean;
  /** Total pesanan. Bila diisi, baris Total tampil di bawah daftar (order 1 layanan ikut ditampilkan) */
  total?: number;
  /** Potongan kupon/promo, tampil di atas Total bila lebih dari 0 */
  discount?: number;
}

const OrderItemsList: React.FC<OrderItemsListProps> = ({
  order,
  compact = false,
  total,
  discount = 0,
}) => {
  const { groups, totalCount } = useMemo(
    () => parseOrderItems(order),
    [order.item, order.itemsDetail]
  );

  // Order kecil (2–3 item) langsung tampil terbuka; order besar (4+ item) diringkas per grup
  const defaultExpanded = totalCount <= 3;
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const showTotal = typeof total === "number";
  if (totalCount === 0 || (totalCount === 1 && !showTotal)) return null;

  const isGroupOpen = (name: string) =>
    name in openGroups ? openGroups[name] : defaultExpanded;

  const expandableGroups = groups.filter(
    (g) => g.items.length > 1 || Boolean(g.items[0]?.variantLabel)
  );
  // Sisakan ruang selebar panah buka/tutup agar semua harga sejajar satu kolom
  const priceInset = expandableGroups.length > 0 ? "mr-[22px]" : "";
  const allOpen =
    expandableGroups.length > 0 &&
    expandableGroups.every((g) => isGroupOpen(g.name));

  const toggleAll = () => {
    const nextState = !allOpen;
    const nextMap: Record<string, boolean> = {};
    for (const g of groups) {
      nextMap[g.name] = nextState;
    }
    setOpenGroups(nextMap);
  };

  const toggleGroup = (name: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [name]: !(name in prev ? prev[name] : defaultExpanded),
    }));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-zinc-400 font-poppins-medium">
          Rincian Layanan{" "}
          <span className="font-price text-zinc-300">({totalCount})</span>
        </p>
        {expandableGroups.length > 0 && (
          <button
            type="button"
            onClick={toggleAll}
            className="text-xs font-poppins-medium text-brand hover:text-brand-light hover:underline underline-offset-2 transition-colors"
          >
            {allOpen ? "Ringkas semua" : "Lihat semua"}
          </button>
        )}
      </div>

      <div className="rounded-xl border border-zinc-800/80 bg-zinc-950 overflow-hidden divide-y divide-zinc-800/70">
        {groups.map((group) => {
          const canExpand =
            group.items.length > 1 || Boolean(group.items[0]?.variantLabel);
          const open = canExpand && isGroupOpen(group.name);
          const totalQty = group.items.reduce((s, it) => s + it.qty, 0);

          return (
            <div key={group.name}>
              {canExpand ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.name)}
                  aria-expanded={open}
                  className={`w-full text-left flex items-center justify-between gap-3 transition-colors hover:bg-zinc-900/70 ${
                    compact ? "px-3 py-2" : "px-3.5 py-2.5"
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2 flex-wrap">
                    <span className="text-xs sm:text-[13px] font-poppins-medium text-zinc-100 leading-snug">
                      {group.name}
                    </span>
                    <span className="text-[11px] font-price px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 leading-none">
                      {group.items.length} item
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {group.hasPrice && group.totalPrice > 0 && (
                      <span className="font-price text-xs text-zinc-300">
                        {formatIDR(group.totalPrice)}
                      </span>
                    )}
                    <CaretDown
                      className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-150 ${
                        open ? "rotate-180 text-brand" : ""
                      }`}
                      weight="bold"
                    />
                  </div>
                </button>
              ) : (
                <div
                  className={`flex items-center justify-between gap-3 ${
                    compact ? "px-3 py-2" : "px-3.5 py-2.5"
                  }`}
                >
                  <span className="text-xs sm:text-[13px] font-poppins-medium text-zinc-100 leading-snug">
                    {group.name}
                    {totalQty > 1 ? ` (×${totalQty})` : ""}
                  </span>
                  {group.hasPrice && group.totalPrice > 0 && (
                    <span className={`font-price text-xs text-zinc-300 flex-shrink-0 ${priceInset}`}>
                      {formatIDR(group.totalPrice)}
                    </span>
                  )}
                </div>
              )}

              {open && (
                <ul
                  className={`bg-zinc-900/35 border-t border-zinc-800/60 divide-y divide-zinc-800/40 ${
                    compact ? "px-3 py-1" : "px-3.5 py-1.5"
                  }`}
                >
                  {group.items.map((it, idx) => (
                    <li
                      key={idx}
                      className="py-1.5 flex items-baseline justify-between gap-3 text-xs"
                    >
                      <span className="text-zinc-300 leading-snug flex items-start gap-2 min-w-0">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-brand/70 mt-1.5 flex-shrink-0"
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          {it.variantLabel || it.fullName}
                          {it.qty > 1 && (
                            <span className="ml-1.5 font-price text-[11px] text-brand">
                              ×{it.qty}
                            </span>
                          )}
                        </span>
                      </span>
                      {typeof it.price === "number" && it.price > 0 && (
                        <span className={`font-price text-[11px] text-zinc-400 flex-shrink-0 ${priceInset}`}>
                          {formatIDR(it.price * it.qty)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
        {showTotal && (
          <div className="px-3.5 py-3 bg-raised space-y-1">
            {discount > 0 && (
              <div className="flex items-center justify-between gap-3 text-xs text-zinc-400">
                <span>Diskon</span>
                <span className={`font-price flex-shrink-0 ${priceInset}`}>
                  -{formatIDR(discount)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-poppins-semi text-fg">Total</span>
              <span className={`font-price text-base text-fg flex-shrink-0 ${priceInset}`}>
                {formatIDR(total)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(OrderItemsList);
