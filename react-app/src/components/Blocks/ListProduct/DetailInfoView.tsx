"use client";

import React, { useMemo } from "react";
import {
  ArrowUpRight,
  Check,
  Plus,
  X,
} from "@phosphor-icons/react/dist/ssr";
import {
  findPrerequisiteItemLink,
  PRODUCT_PREREQUISITE_LINKS,
  type PrerequisiteCartTarget,
  type PrerequisiteOpenTarget,
} from "@/data/prerequisiteLinks";
import type { ProductVariant } from "@/data/products";
import {
  addToCart,
  defaultGameAvailability,
  defaultManagedProducts,
  pushToast,
  removeFromCart,
  useAppDispatch,
  useAppSelector,
  useHydrated,
  type CartItemState,
  type ManagedProduct,
} from "@/store/ReduxProvider";

type BulletKind = "info" | "check" | "cross";

interface DetailBullet {
  type: "bullet";
  kind: BulletKind;
  text: string;
  note?: string;
}

interface DetailGroupItem {
  label?: string;
  detail: string;
}

interface DetailGroup {
  type: "group";
  title: string;
  items: DetailGroupItem[];
}

type DetailBlock = DetailBullet | DetailGroup;

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const stripBulletPrefix = (line: string): { kind: BulletKind; text: string } => {
  if (/^✔️?\s*/.test(line)) {
    return { kind: "check", text: line.replace(/^✔️?\s*/, "").trim() };
  }
  if (/^❌\s*/.test(line)) {
    return { kind: "cross", text: line.replace(/^❌\s*/, "").trim() };
  }
  return {
    kind: "info",
    text: line.replace(/^[•·▪▸]\s*/, "").trim(),
  };
};

const isSubLine = (line: string) => /^[-–—]\s+/.test(line);

const splitInlineNote = (text: string): { main: string; note?: string } => {
  const match = text.match(/^(.*?)(?:\s+Catatan:\s*)(.+)$/i);
  if (!match) return { main: text };
  const main = match[1].trim();
  const note = match[2].trim();
  return main ? { main, note } : { main: text };
};

const parseSubItem = (rawLine: string): DetailGroupItem => {
  const clean = rawLine.replace(/^[-–—]\s+/, "").trim();
  const emIdx = clean.indexOf(" — ");
  if (emIdx > 0) {
    return {
      label: clean.slice(0, emIdx).trim(),
      detail: clean.slice(emIdx + 3).trim(),
    };
  }
  const enIdx = clean.indexOf(" – ");
  if (enIdx > 0) {
    return {
      label: clean.slice(0, enIdx).trim(),
      detail: clean.slice(enIdx + 3).trim(),
    };
  }
  return { detail: clean };
};

function parseDetailInfo(raw: string): DetailBlock[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const blocks: DetailBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const current = lines[i];

    if (!isSubLine(current) && i + 1 < lines.length && isSubLine(lines[i + 1])) {
      const { text: headerText } = stripBulletPrefix(current);
      const title = headerText
        .replace(/:$/, "")
        .replace(/\s+berikut$/i, "")
        .trim();
      const items: DetailGroupItem[] = [];
      i++;
      while (i < lines.length && isSubLine(lines[i])) {
        items.push(parseSubItem(lines[i]));
        i++;
      }
      blocks.push({ type: "group", title, items });
      continue;
    }

    if (isSubLine(current)) {
      const items: DetailGroupItem[] = [];
      while (i < lines.length && isSubLine(lines[i])) {
        items.push(parseSubItem(lines[i]));
        i++;
      }
      blocks.push({ type: "group", title: "Rincian", items });
      continue;
    }

    const { kind, text } = stripBulletPrefix(current);
    const { main, note } = splitInlineNote(text);
    blocks.push({ type: "bullet", kind, text: main, note });
    i++;
  }

  return blocks;
}

interface ResolvedTarget {
  key: string;
  product: ManagedProduct;
  variant: ProductVariant;
  variantIdx: number;
  cartLineId: number;
  cartMatch?: CartItemState;
  orderable: boolean;
}

interface DetailPrerequisiteGroupProps {
  group: DetailGroup;
  productId?: number;
  onOpenProduct?: (target: PrerequisiteOpenTarget) => void;
}

const DetailPrerequisiteGroup: React.FC<DetailPrerequisiteGroupProps> = ({
  group,
  productId,
  onOpenProduct,
}) => {
  const dispatch = useAppDispatch();
  const reduxProducts = useAppSelector((s) => s.catalog.products);
  const reduxAvailability = useAppSelector(
    (s) => s.catalog.config.gameAvailability
  );
  const cartItems = useAppSelector((s) => s.cart.items);
  const hydrated = useHydrated();

  const products = hydrated ? reduxProducts : defaultManagedProducts;
  const gameAvailability = hydrated
    ? reduxAvailability || defaultGameAvailability
    : defaultGameAvailability;

  const productById = useMemo(() => {
    const map = new Map<number, ManagedProduct>();
    for (const p of products) {
      map.set(p.id, p);
    }
    return map;
  }, [products]);

  const isVisible = (p: ManagedProduct | undefined): p is ManagedProduct => {
    if (!p) return false;
    if (p.active === false || p.availabilityMode === "hidden") return false;
    if ((gameAvailability[p.game] || "active") === "hidden") return false;
    return true;
  };

  const isOrderable = (p: ManagedProduct): boolean => {
    if (
      p.availabilityMode === "unavailable" ||
      (gameAvailability[p.game] || "active") === "unavailable"
    ) {
      return false;
    }
    if (p.hasSlot && typeof p.stock === "number" && p.stock <= 0) {
      return false;
    }
    return true;
  };

  const resolveCartTarget = (
    target: PrerequisiteCartTarget
  ): ResolvedTarget | null => {
    const prod = productById.get(target.productId);
    if (!isVisible(prod)) return null;
    const variants = prod.variants || [];
    const variantIdx = variants.findIndex((v) => v.id === target.variantId);
    if (variantIdx < 0) return null;
    const variant = variants[variantIdx];
    const cartMatch = cartItems.find(
      (item) =>
        !item.bannerId &&
        (item.productId ?? item.id) === prod.id &&
        (item.variantId || "") === variant.id
    );
    return {
      key: `${prod.id}:${variant.id}`,
      product: prod,
      variant,
      variantIdx,
      cartLineId: prod.id * 1000 + (variantIdx + 1),
      cartMatch,
      orderable: isOrderable(prod),
    };
  };

  const resolvedRows = useMemo(() => {
    return group.items.map((item) => {
      const link = findPrerequisiteItemLink(productId, item.label, item.detail);
      if (!link) {
        return {
          item,
          link: null,
          targets: [] as ResolvedTarget[],
          openProduct: undefined as ManagedProduct | undefined,
        };
      }

      const targets = (link.targets || [])
        .map(resolveCartTarget)
        .filter((t): t is ResolvedTarget => t !== null);

      const openCandidate = productById.get(link.openProductId);
      const openProduct = isVisible(openCandidate) ? openCandidate : undefined;

      return {
        item,
        link,
        targets,
        openProduct,
      };
    });
  }, [group.items, productId, productById, cartItems, gameAvailability]);

  const hasInteractiveRows = resolvedRows.some(
    (r) => r.targets.length > 0 || Boolean(r.openProduct)
  );

  // Kumpulkan semua target unik dari seluruh baris (anti duplikat untuk quest yang dipakai multi-area)
  const uniqueGroupTargets = useMemo(() => {
    const seen = new Set<string>();
    const list: ResolvedTarget[] = [];
    for (const row of resolvedRows) {
      for (const t of row.targets) {
        if (!seen.has(t.key)) {
          seen.add(t.key);
          list.push(t);
        }
      }
    }
    return list;
  }, [resolvedRows]);

  const missingGroupTargets = uniqueGroupTargets.filter(
    (t) => !t.cartMatch && t.orderable
  );
  const allGroupInCart =
    uniqueGroupTargets.length > 0 &&
    uniqueGroupTargets.every((t) => Boolean(t.cartMatch));

  const bundleConfig = productId
    ? PRODUCT_PREREQUISITE_LINKS[productId]?.bundleLink
    : undefined;
  const bundleProduct = bundleConfig
    ? productById.get(bundleConfig.productId)
    : undefined;
  const visibleBundleProduct = isVisible(bundleProduct)
    ? bundleProduct
    : undefined;
  const bundleInCart = Boolean(
    visibleBundleProduct &&
      bundleConfig?.variantIds?.length &&
      bundleConfig.variantIds.every((vid) =>
        cartItems.some(
          (item) =>
            !item.bannerId &&
            (item.productId ?? item.id) === visibleBundleProduct.id &&
            (item.variantId || "") === vid
        )
      )
  );

  const dispatchAddTargets = (targets: ResolvedTarget[]) => {
    targets.forEach((t) => {
      dispatch(
        addToCart({
          id: t.cartLineId,
          productId: t.product.id,
          variantId: t.variant.id,
          name: `${t.product.name} — ${t.variant.label}`,
          game: t.product.game,
          price: t.variant.price,
          image: t.variant.image || t.product.image,
          qty: 1,
          maxQty:
            t.product.hasSlot &&
            typeof t.product.stock === "number" &&
            t.product.stock > 0
              ? t.product.stock
              : undefined,
        })
      );
    });
  };

  const handleRowCartAction = (targets: ResolvedTarget[]) => {
    if (targets.length === 0) return;

    const allInCart = targets.every((t) => Boolean(t.cartMatch));
    if (allInCart) {
      targets.forEach((t) => {
        if (t.cartMatch) {
          dispatch(removeFromCart(t.cartMatch.id));
        }
      });
      dispatch(
        pushToast({
          message:
            targets.length > 1
              ? `${targets.length} quest prasyarat dihapus dari keranjang`
              : `${targets[0].variant.label} dihapus dari keranjang`,
          type: "info",
        })
      );
      return;
    }

    const toAdd = targets.filter((t) => !t.cartMatch && t.orderable);
    if (toAdd.length === 0) return;

    dispatchAddTargets(toAdd);
    dispatch(
      pushToast({
        message:
          toAdd.length > 1
            ? `${toAdd.length} quest prasyarat ditambahkan ke keranjang`
            : `${toAdd[0].variant.label} ditambahkan ke keranjang`,
        type: "success",
      })
    );
  };

  const handleAddAllMissing = () => {
    if (missingGroupTargets.length === 0) return;
    dispatchAddTargets(missingGroupTargets);
    dispatch(
      pushToast({
        message: `${missingGroupTargets.length} quest prasyarat ditambahkan ke keranjang`,
        type: "success",
      })
    );
  };

  const getMinProductPrice = (prod: ManagedProduct) => {
    const prices = (prod.variants || [])
      .map((v) => v.price)
      .filter((p) => p > 0);
    return prices.length > 0 ? Math.min(...prices) : prod.price;
  };

  return (
    <div className="border-t border-zinc-800/60 pt-3.5 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-poppins-semi text-zinc-100 leading-snug">
            {group.title}
          </p>
          {hasInteractiveRows && (
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
              Klik nama quest untuk buka produk, tekan + untuk tambah ke keranjang.
            </p>
          )}
        </div>

        {uniqueGroupTargets.length >= 2 && (
          allGroupInCart ? (
            <span className="inline-flex items-center gap-1 text-xs font-poppins-semi text-emerald-500 dark:text-emerald-400 flex-shrink-0 mt-0.5">
              <Check className="w-3 h-3" weight="bold" />
              <span>Semua masuk</span>
            </span>
          ) : missingGroupTargets.length > 0 ? (
            <button
              type="button"
              onClick={handleAddAllMissing}
              className="inline-flex items-center gap-1 text-xs font-poppins-semi text-brand hover:text-brand-light hover:underline underline-offset-2 flex-shrink-0 mt-0.5 transition-colors"
            >
              <Plus className="w-3 h-3" weight="bold" />
              <span>Tambah semua</span>
            </button>
          ) : null
        )}
      </div>

      <div className="rounded-2xl border-2 border-line bg-sunken shadow-[0_3px_0_0_var(--shadow-hard)] overflow-hidden divide-y divide-line/80">
        {resolvedRows.map(({ item, link, targets, openProduct }, idx) => {
          const hasDirectTargets = targets.length > 0;
          const inCartCount = targets.filter((t) => Boolean(t.cartMatch)).length;
          const allInCart = hasDirectTargets && inCartCount === targets.length;
          const partialInCart = hasDirectTargets && inCartCount > 0 && !allInCart;
          const missingTargets = targets.filter((t) => !t.cartMatch);
          const totalPrice = targets.reduce((s, t) => s + t.variant.price, 0);
          const remainingPrice = missingTargets.reduce(
            (s, t) => s + t.variant.price,
            0
          );
          const canAddMissing =
            hasDirectTargets &&
            missingTargets.length > 0 &&
            missingTargets.every((t) => t.orderable);

          const openTargetPayload: PrerequisiteOpenTarget | null =
            link && openProduct
              ? {
                  productId: openProduct.id,
                  variantIds: link.openVariantIds,
                  search: link.openSearch,
                }
              : null;

          const canOpen = Boolean(openTargetPayload && onOpenProduct);

          const infoContent = item.label ? (
            <>
              <div className="flex items-start gap-1 min-w-0">
                <p
                  className={`text-xs sm:text-[13px] font-poppins-medium leading-snug transition-colors ${
                    canOpen
                      ? "text-zinc-100 group-hover:text-brand"
                      : "text-zinc-100"
                  }`}
                >
                  {item.label}
                </p>
                {canOpen && (
                  <ArrowUpRight
                    className="w-3.5 h-3.5 mt-0.5 text-zinc-500 group-hover:text-brand flex-shrink-0 transition-colors"
                    weight="bold"
                  />
                )}
              </div>
              <p className="text-xs text-zinc-400 leading-snug mt-0.5">
                {item.detail}
              </p>
            </>
          ) : (
            <div className="flex items-start gap-1 min-w-0">
              <p
                className={`text-xs sm:text-[13px] leading-snug transition-colors ${
                  canOpen
                    ? "text-zinc-200 group-hover:text-brand"
                    : "text-zinc-200"
                }`}
              >
                {item.detail}
              </p>
              {canOpen && (
                <ArrowUpRight
                  className="w-3.5 h-3.5 mt-0.5 text-zinc-500 group-hover:text-brand flex-shrink-0 transition-colors"
                  weight="bold"
                />
              )}
            </div>
          );

          return (
            <div
              key={idx}
              className={`px-3 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                allInCart
                  ? "bg-brand/[0.06]"
                  : "hover:bg-raised/60"
              }`}
            >
              {canOpen && openTargetPayload && onOpenProduct ? (
                <button
                  type="button"
                  onClick={() => onOpenProduct(openTargetPayload)}
                  className="min-w-0 flex-1 text-left group"
                  title={`Buka produk ${openProduct?.name || ""}`}
                >
                  {infoContent}
                </button>
              ) : (
                <div className="min-w-0 flex-1">{infoContent}</div>
              )}

              {(hasDirectTargets || (canOpen && openProduct)) && (
                <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
                  <div className="text-right">
                    {hasDirectTargets ? (
                      <>
                        <p
                          className={`font-price text-xs leading-tight ${
                            allInCart ? "text-brand" : "text-zinc-200"
                          }`}
                        >
                          {partialInCart
                            ? `+ ${formatIDR(remainingPrice)}`
                            : formatIDR(totalPrice)}
                        </p>
                        {partialInCart && (
                          <p className="text-[10px] text-zinc-500 leading-tight mt-0.5 tabular-nums">
                            {inCartCount}/{targets.length} masuk
                          </p>
                        )}
                      </>
                    ) : openProduct ? (
                      <>
                        <p className="text-[10px] text-zinc-500 leading-tight">
                          Mulai
                        </p>
                        <p className="font-price text-xs text-zinc-200 leading-tight">
                          {formatIDR(getMinProductPrice(openProduct))}
                        </p>
                      </>
                    ) : null}
                  </div>

                  {hasDirectTargets ? (
                    <button
                      type="button"
                      disabled={!allInCart && !canAddMissing}
                      onClick={() => handleRowCartAction(targets)}
                      aria-label={
                        allInCart
                          ? `Hapus ${item.label || item.detail} dari keranjang`
                          : `Tambah ${item.label || item.detail} ke keranjang`
                      }
                      title={
                        allInCart
                          ? "Di keranjang (klik untuk hapus)"
                          : !canAddMissing
                          ? "Layanan sedang tutup"
                          : "Tambah ke keranjang"
                      }
                      className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center flex-shrink-0 active:translate-y-[2px] transition-[transform,background-color,border-color,color,box-shadow] duration-100 ${
                        allInCart
                          ? "bg-brand border-ink text-ink shadow-[0_2px_0_0_#1b7f9b] active:shadow-none"
                          : canAddMissing
                          ? "bg-raised border-line-strong text-zinc-200 shadow-[0_2px_0_0_var(--shadow-hard)] hover:border-brand/60 hover:text-brand-light active:shadow-none"
                          : "bg-zinc-900 border-line text-zinc-500 cursor-not-allowed shadow-none active:translate-y-0"
                      }`}
                    >
                      {allInCart ? (
                        <Check className="w-3.5 h-3.5" weight="bold" />
                      ) : !canAddMissing ? (
                        <X className="w-3.5 h-3.5" weight="bold" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" weight="bold" />
                      )}
                    </button>
                  ) : openTargetPayload && onOpenProduct ? (
                    <button
                      type="button"
                      onClick={() => onOpenProduct(openTargetPayload)}
                      aria-label={link?.openLabel || "Buka produk"}
                      title={link?.openLabel || `Buka ${openProduct?.name || "produk"}`}
                      className="w-8 h-8 rounded-xl border-2 border-line-strong bg-raised text-brand shadow-[0_2px_0_0_var(--shadow-hard)] hover:border-brand/60 hover:text-brand-light active:translate-y-[2px] active:shadow-none flex items-center justify-center flex-shrink-0 transition-[transform,border-color,color,box-shadow] duration-100"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" weight="bold" />
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          );
        })}

        {bundleConfig && visibleBundleProduct && onOpenProduct && (
          <button
            type="button"
            onClick={() =>
              onOpenProduct({
                productId: visibleBundleProduct.id,
                variantIds: bundleConfig.variantIds,
                search: bundleConfig.search,
              })
            }
            className="w-full px-3 py-2.5 bg-raised/60 hover:bg-raised flex items-center justify-between gap-2 text-left transition-colors group"
          >
            <div className="min-w-0 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-poppins-medium text-zinc-400 group-hover:text-brand-light transition-colors">
                Buka {bundleConfig.label}
              </span>
              {bundleInCart && (
                <span className="inline-flex items-center gap-0.5 text-[11px] font-poppins-medium text-emerald-500 dark:text-emerald-400">
                  <Check className="w-3 h-3" weight="bold" />
                  Di keranjang
                </span>
              )}
            </div>
            <ArrowUpRight
              className="w-3.5 h-3.5 text-zinc-500 group-hover:text-brand flex-shrink-0 transition-colors"
              weight="bold"
            />
          </button>
        )}
      </div>
    </div>
  );
};

interface DetailInfoViewProps {
  text: string;
  productId?: number;
  onOpenProduct?: (target: PrerequisiteOpenTarget) => void;
}

const DetailInfoView: React.FC<DetailInfoViewProps> = ({
  text,
  productId,
  onOpenProduct,
}) => {
  const blocks = useMemo(() => parseDetailInfo(text), [text]);
  if (blocks.length === 0) return null;

  const sections: Array<
    { type: "bullets"; items: DetailBullet[] } | { type: "group"; group: DetailGroup }
  > = [];

  for (const block of blocks) {
    if (block.type === "bullet") {
      const prev = sections[sections.length - 1];
      if (prev && prev.type === "bullets") {
        prev.items.push(block);
      } else {
        sections.push({ type: "bullets", items: [block] });
      }
    } else {
      sections.push({ type: "group", group: block });
    }
  }

  return (
    <div className="border-t border-zinc-800/70 pt-4 space-y-4">
      <p className="text-sm font-poppins-semi text-zinc-100">Keterangan</p>

      {sections.map((section, sIdx) => {
        if (section.type === "group") {
          return (
            <DetailPrerequisiteGroup
              key={`${productId ?? "x"}-${sIdx}-${section.group.title}`}
              group={section.group}
              productId={productId}
              onOpenProduct={onOpenProduct}
            />
          );
        }

        const hasChecklist = section.items.some((it) => it.kind !== "info");

        return (
          <ul key={sIdx} className="space-y-2">
            {section.items.map((item, bIdx) => (
              <li
                key={bIdx}
                className={hasChecklist ? "flex items-start gap-2" : "space-y-1"}
              >
                {item.kind === "check" && (
                  <Check
                    className="w-4 h-4 text-emerald-500 dark:text-emerald-400 flex-shrink-0 mt-0.5"
                    weight="bold"
                  />
                )}
                {item.kind === "cross" && (
                  <X
                    className="w-4 h-4 text-zinc-500 flex-shrink-0 mt-0.5"
                    weight="bold"
                  />
                )}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p
                    className={`text-[13px] leading-relaxed ${
                      item.kind === "cross"
                        ? "text-zinc-500 line-through decoration-zinc-700"
                        : "text-zinc-300"
                    }`}
                  >
                    {item.text}
                  </p>
                  {item.note && (
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      <span className="font-poppins-medium text-zinc-300">
                        Catatan:{" "}
                      </span>
                      {item.note}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        );
      })}
    </div>
  );
};

export default React.memo(DetailInfoView);
