"use client";

import React, { useState, useMemo } from "react";
import Item from "./Item";
import ItemCheckout, { CompletedOrderSummary } from "./ItemCheckout";
import Title from "@/components/Elements/Title";
import AppImage from "@/components/Elements/AppImage";
import ConfirmDialog from "@/components/Elements/ConfirmDialog";
import {
  ShoppingBag,
  ArrowLeft,
  Trash,
  CheckCircle,
  Copy,
  Check,
  WhatsappLogo,
  UserCircle,
  DownloadSimple,
  QrCode,
  ShieldCheck,
  Receipt,
  ShareNetwork,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";
import { downloadNota, shareNota, NotaData } from "@/lib/orderNota";
import {
  useAppDispatch,
  useAppSelector,
  useHydrated,
  removeFromCart,
  updateCartQty,
  clearCart,
  pushToast,
  CartItemState,
} from "@/store/ReduxProvider";
import {
  useLang,
  translateProductName,
  translateVariantLabel,
  translateUnitLabel,
} from "@/lib/i18n";

const GAME_ICON: Record<string, string> = {
  "Wuthering Waves": "/images/wuwa-icon.jpg",
  "Genshin Impact": "/images/54795ec619ebda94c86d00184861c96f.webp",
  "Honkai Star Rail": "/images/e52da5a31de788599378924f0e639557.webp",
  "Arknights: Endfield": "/images/endfield-icon.jpg",
};

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const ListItem: React.FC = () => {
  const dispatch = useAppDispatch();
  const reduxItems = useAppSelector((s) => s.cart.items);
  const storeConfig = useAppSelector((s) => s.catalog.config);
  const hydrated = useHydrated();
  const { lang, isEn } = useLang();
  const formatCartItemName = (raw: string) => {
    const parts = raw.split(" — ");
    if (parts.length >= 2) {
      return `${translateProductName(parts[0], lang)} — ${translateVariantLabel(parts.slice(1).join(" — "), lang)}`;
    }
    return translateProductName(raw, lang);
  };
  const [completedOrder, setCompletedOrder] =
    useState<CompletedOrderSummary | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [notaBusy, setNotaBusy] = useState(false);

  const toNotaData = (summary: CompletedOrderSummary): NotaData => {
    const o = summary.order;
    return {
      invoiceId: o.id,
      customer: o.customer,
      paymentMethod: o.paymentMethod || "QRIS",
      items:
        o.itemsDetail && o.itemsDetail.length > 0
          ? o.itemsDetail
          : [{ name: o.item, game: o.game, qty: 1, price: o.subTotal }],
      subTotal: o.subTotal,
      discount: o.discount,
      couponCode: o.couponCode,
      total: o.amount,
      notes: o.requestNotes,
    };
  };

  const handleNota = async (mode: "download" | "share") => {
    if (!completedOrder || notaBusy) return;
    setNotaBusy(true);
    try {
      const data = toNotaData(completedOrder);
      if (mode === "share" && (await shareNota(data))) return;
      await downloadNota(data);
      dispatch(
        pushToast({
          message:
            mode === "share"
              ? "Nota diunduh. Lampirkan gambarnya di chat WhatsApp Admin."
              : "Nota berhasil diunduh",
          type: "success",
        })
      );
    } catch {
      dispatch(pushToast({ message: "Gagal membuat nota", type: "error" }));
    } finally {
      setNotaBusy(false);
    }
  };
  const [cartConfirm, setCartConfirm] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const items = hydrated ? reduxItems : [];

  const subTotal = items.reduce((acc, it) => acc + it.price * (it.qty || 0), 0);
  const rawPromo = hydrated
    ? Math.max(0, Number(storeConfig.promoDiscount) || 0)
    : 0;
  const discount = rawPromo > 0 && subTotal > rawPromo ? rawPromo : 0;

  const groupedItems = useMemo(() => {
    const groups: Array<{ game: string; list: CartItemState[] }> = [];
    const indexByGame = new Map<string, number>();
    items.forEach((it) => {
      const gameKey = it.game || "Layanan Joki";
      const existingIdx = indexByGame.get(gameKey);
      if (existingIdx !== undefined) {
        groups[existingIdx].list.push(it);
      } else {
        indexByGame.set(gameKey, groups.length);
        groups.push({ game: gameKey, list: [it] });
      }
    });
    return groups;
  }, [items]);

  const handleCopyInvoice = (id: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(id).catch(() => {});
    }
    setCopiedId(true);
    dispatch(pushToast({ message: `Kode invoice ${id} disalin`, type: "info" }));
    setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-14">
      {/* Header Halaman Keranjang */}
      <div className="mb-5 sm:mb-6 flex items-end justify-between gap-3">
        <div>
          <Link href="/home" className="inline-flex items-center gap-1 mb-2 text-xs text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"><ArrowLeft className="w-3.5 h-3.5" /><span>{isEn ? "Continue shopping" : "Lanjut belanja"}</span></Link>
          <Title>{isEn ? "Shopping Cart" : "Keranjang Belanja"}</Title>
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              type="button"
              onClick={() =>
                setCartConfirm({
                  title: isEn ? "Clear Shopping Cart?" : "Kosongkan Keranjang Belanja?",
                  description: isEn
                    ? `All ${items.length} services in your cart will be removed.`
                    : `Seluruh ${items.length} layanan di keranjang Anda akan dihapus.`,
                  confirmLabel: isEn ? "Yes, Clear" : "Ya, Kosongkan",
                  onConfirm: () => {
                    dispatch(clearCart());
                    dispatch(
                      pushToast({
                        message: isEn ? "Cart cleared" : "Keranjang dikosongkan",
                        type: "info",
                      })
                    );
                  },
                })
              }
              className="h-9 px-3 -mr-3 sm:mr-0 rounded-md text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 text-xs sm:text-sm font-poppins-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Trash className="w-4 h-4" />
              <span>{isEn ? "Clear" : "Kosongkan"}</span>
            </button>
          )}
        </div>
      </div>

      {items.length === 0 && completedOrder ? (
        /* Layar sukses: tiket kertas terang, senada dengan nota PNG */
        <div className="max-w-md mx-auto space-y-5 px-1">
          <div className="flex flex-col items-center text-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 border-2 border-brand/35 px-3 py-1 text-xs font-poppins-semi text-brand-light">
              <CheckCircle className="w-4 h-4" weight="fill" />
              {isEn ? "Order recorded" : "Pesanan tercatat"}
            </span>
            <h3 className="text-xl sm:text-2xl font-poppins-semi text-fg tracking-tight">
              {isEn ? "Pay & message Admin" : "Tinggal bayar & chat Admin"}
            </h3>
          </div>

          <div className="ticket-paper p-5">
            <div className="flex flex-col items-center gap-2">
              <img
                src="/images/logo-saynote.png"
                alt="SAYNOTE"
                className="h-10 w-auto"
              />
              <p className="font-price text-[10px] tracking-[0.25em] text-zinc-500">
                NOTA PESANAN · JASA JOKI
              </p>
            </div>

            <div className="ticket-perf" />

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-poppins-semi tracking-[0.18em] text-zinc-500">
                  NO. INVOICE
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-price text-2xl text-ink truncate">
                    {completedOrder.order.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyInvoice(completedOrder.order.id)}
                    className="w-8 h-8 rounded-lg border-2 border-ink bg-white text-ink flex items-center justify-center shadow-[0_2px_0_0_#06222c] active:translate-y-[2px] active:shadow-none flex-shrink-0"
                    aria-label="Salin kode invoice"
                  >
                    {copiedId ? (
                      <Check className="w-4 h-4 text-emerald-600" weight="bold" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
              <span className="mt-1 rounded-full border-2 border-ink bg-spark px-2.5 py-1 font-price text-[10px] tracking-wider text-ink flex-shrink-0">
                BELUM DIBAYAR
              </span>
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Layanan</dt>
                <dd className="text-ink font-poppins-medium text-right">
                  {completedOrder.order.item}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Bayar via</dt>
                <dd className="text-ink font-poppins-medium">
                  {completedOrder.order.paymentMethod || "QRIS"} · admin Rp 0
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-ink px-4 py-3">
              <span className="text-[11px] font-poppins-semi tracking-[0.18em] text-[#c8f3fc]">
                TOTAL BAYAR
              </span>
              <span className="font-price text-2xl text-[#7ddcf3]">
                {formatIDR(completedOrder.order.amount)}
              </span>
            </div>

            {(completedOrder.order.paymentMethod || "QRIS") === "QRIS" && (
              <>
                <div className="ticket-perf" />
                <div className="text-center space-y-3">
                  <p className="flex items-center justify-center gap-1.5 text-xs font-poppins-semi text-ink">
                    <QrCode className="w-4 h-4" />
                    Scan QRIS untuk bayar
                  </p>
                  <img
                    src="/images/qris-saynote.jpg"
                    alt="QRIS TOKO SAYNOTE"
                    className="w-56 h-auto mx-auto rounded-xl border-2 border-ink bg-white p-2"
                  />
                  <p className="font-price text-[10px] text-zinc-500">NMID ID1023258891473</p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const nominal = String(completedOrder.order.amount);
                        navigator.clipboard?.writeText(nominal).catch(() => {});
                        dispatch(
                          pushToast({
                            message: `Nominal ${formatIDR(completedOrder.order.amount)} disalin`,
                            type: "info",
                          })
                        );
                      }}
                      className="h-9 px-3 rounded-xl border-2 border-ink bg-white text-ink text-xs font-poppins-semi inline-flex items-center gap-1.5 shadow-[0_3px_0_0_#06222c] active:translate-y-[3px] active:shadow-none"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Salin Nominal
                    </button>
                    <a
                      href="/images/qris-saynote.jpg"
                      download="QRIS-TOKO-SAYNOTE.jpg"
                      className="h-9 px-3 rounded-xl border-2 border-ink bg-white text-ink text-xs font-poppins-semi inline-flex items-center gap-1.5 shadow-[0_3px_0_0_#06222c] active:translate-y-[3px] active:shadow-none"
                    >
                      <DownloadSimple className="w-3.5 h-3.5" />
                      Unduh QRIS
                    </a>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="space-y-2.5">
            <a
              href={completedOrder.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-btn-primary w-full h-12 text-[15px] gap-2"
            >
              <WhatsappLogo className="w-5 h-5" weight="fill" />
              <span>Kirim ke WhatsApp Admin</span>
            </a>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleNota("share")}
                disabled={notaBusy}
                className="ui-btn-secondary h-11 !px-2 text-xs gap-1.5 disabled:opacity-60"
              >
                <ShareNetwork className="w-4 h-4" />
                <span>Kirim Nota</span>
              </button>
              <button
                type="button"
                onClick={() => handleNota("download")}
                disabled={notaBusy}
                className="ui-btn-secondary h-11 !px-2 text-xs gap-1.5 disabled:opacity-60"
              >
                <Receipt className="w-4 h-4" />
                <span>Unduh Nota</span>
              </button>
              <Link
                href={`/cek-order?id=${encodeURIComponent(completedOrder.order.id)}`}
                className="ui-btn-secondary h-11 !px-2 text-xs gap-1.5"
              >
                <UserCircle className="w-4 h-4" />
                <span>Lacak</span>
              </Link>
            </div>
          </div>

          <p className="flex items-start gap-2 text-xs text-zinc-400 leading-relaxed px-1">
            <ShieldCheck className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
            <span>Kirim detail login/OTP <strong className="text-fg font-poppins-medium">hanya via WhatsApp Admin</strong>.</span>
          </p>
        </div>
      ) : items.length === 0 ? (
        <div className="sticker-panel p-12 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-brand/10 border-2 border-brand/35 text-brand flex items-center justify-center mb-4 -rotate-6">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-poppins-semi text-zinc-100 mb-1.5">
            {isEn ? "Your Cart is Empty" : "Keranjang Belanja Kosong"}
          </h3>
          <p className="text-sm text-zinc-400 mb-6 max-w-sm leading-relaxed">
            {isEn ? "No services selected yet." : "Belum ada layanan dipilih."}
          </p>
          <Link href="/home" className="ui-btn-primary px-6">
            {isEn ? "Browse Catalog" : "Lihat Katalog Joki"}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Kolom Kiri (7/12): Daftar Item Keranjang Dikelompokkan per Game */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {groupedItems.map((group) => {
              const iconSrc =
                GAME_ICON[group.game] ||
                "/images/e52da5a31de788599378924f0e639557.webp";
              return (
                <section key={group.game} className="space-y-2.5">
                  <div className="flex items-center gap-2 min-w-0 px-1">
                      <AppImage
                        src={iconSrc}
                        alt={group.game}
                        width={24}
                        height={24}
                        sizes="24px"
                        className="w-6 h-6 rounded object-cover border border-zinc-700 flex-shrink-0"
                      />
                      <h2 className="text-sm font-poppins-semi text-zinc-100 truncate">
                        {group.game}
                      </h2>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:gap-3">
                    {group.list.map((it) => {
                      const shownName = formatCartItemName(it.name);
                      return (
                      <Item
                        key={it.id}
                        id={it.id}
                        name={shownName}
                        price={it.price}
                        unitLabel={it.unitLabel ? translateUnitLabel(it.unitLabel, lang) : undefined}
                        image={it.image}
                        initialQuantity={it.qty}
                        minQty={it.minQty}
                        maxQty={it.maxQty}
                        onDelete={(id) =>
                          setCartConfirm({
                            title: isEn ? "Remove Service from Cart?" : "Hapus Layanan dari Keranjang?",
                            description: isEn
                              ? `"${shownName}" will be removed from your cart.`
                              : `Layanan "${shownName}" akan dihapus dari keranjang belanja Anda.`,
                            confirmLabel: isEn ? "Yes, Remove" : "Ya, Hapus Item",
                            onConfirm: () => {
                              dispatch(removeFromCart(id));
                              dispatch(
                                pushToast({
                                  message: isEn
                                    ? `${shownName} removed from cart`
                                    : `${shownName} dihapus dari keranjang`,
                                  type: "info",
                                })
                              );
                            },
                          })
                        }
                        onQuantityChange={(val) =>
                          dispatch(updateCartQty({ id: it.id, qty: val }))
                        }
                      />
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Kolom Kanan (5/12): Panel Akun, Pembayaran, Tiket Kupon & Ringkasan */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <ItemCheckout
              items={items}
              subTotal={subTotal}
              discount={discount}
              waNumber={storeConfig.waNumber}
              onOrderSuccess={(summary) => setCompletedOrder(summary)}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cartConfirm)}
        title={cartConfirm?.title || ""}
        description={cartConfirm?.description || ""}
        confirmLabel={cartConfirm?.confirmLabel}
        permanent={false}
        onConfirm={() => {
          cartConfirm?.onConfirm();
          setCartConfirm(null);
        }}
        onCancel={() => setCartConfirm(null)}
      />
    </main>
  );
};

export default ListItem;
