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
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  removeFromCart,
  updateCartQty,
  clearCart,
  pushToast,
  CartItemState,
} from "@/store/ReduxProvider";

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
  const hydrated = useAppSelector((s) => s.ui.hydrated);
  const [completedOrder, setCompletedOrder] =
    useState<CompletedOrderSummary | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [cartConfirm, setCartConfirm] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const items = hydrated ? reduxItems : [];

  const totalQty = items.reduce((acc, it) => acc + (it.qty || 0), 0);
  const subTotal = items.reduce((acc, it) => acc + it.price * (it.qty || 0), 0);
  const discount = items.length > 0 ? storeConfig.promoDiscount : 0;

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
      <div className="mb-6 pb-5 border-b border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Title>Keranjang Belanja</Title>
          <p className="text-sm text-zinc-400 mt-1">
            {items.length > 0
              ? `${items.length} jenis produk (${totalQty} item) siap diproses.`
              : completedOrder
              ? "Pesanan kamu sudah tercatat dan diteruskan ke admin."
              : "Belum ada item di keranjang kamu."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              type="button"
              onClick={() =>
                setCartConfirm({
                  title: "Kosongkan Keranjang Belanja?",
                  description: `Seluruh ${items.length} layanan di keranjang Anda akan dihapus.`,
                  confirmLabel: "Ya, Kosongkan",
                  onConfirm: () => {
                    dispatch(clearCart());
                    dispatch(
                      pushToast({ message: "Keranjang dikosongkan", type: "info" })
                    );
                  },
                })
              }
              className="h-10 px-3.5 rounded-md bg-zinc-900 border border-zinc-800 hover:border-rose-500/50 text-zinc-400 hover:text-rose-400 text-sm font-poppins-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <Trash className="w-4 h-4" />
              <span className="hidden sm:inline">Kosongkan</span>
            </button>
          )}
          <Link href="/home" className="ui-btn-secondary h-10 px-4 text-sm gap-1.5">
            <ArrowLeft className="w-4 h-4" />
            <span>Tambah Item</span>
          </Link>
        </div>
      </div>

      {items.length === 0 && completedOrder ? (
        /* Layar Struk Pesanan Berhasil Dibuat */
        <div className="bg-[#111114] border border-zinc-800/90 rounded-xl p-6 sm:p-8 max-w-lg mx-auto space-y-5">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <CheckCircle className="w-6 h-6" weight="fill" />
            </div>
            <h3 className="text-lg sm:text-xl font-poppins-semi text-white">
              Pesanan Berhasil Dibuat
            </h3>
            <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
              Simpan kode invoice di bawah ini untuk memantau progres joki di halaman Profil dan koordinasi login bersama admin WhatsApp.
            </p>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 space-y-3 text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <span className="text-zinc-400">Kode Invoice</span>
              <div className="flex items-center gap-2">
                <span className="font-poppins-semi text-zinc-100 tabular-nums">
                  {completedOrder.order.id}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyInvoice(completedOrder.order.id)}
                  className="p-1.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                  aria-label="Salin invoice"
                >
                  {copiedId ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {completedOrder.accounts && completedOrder.accounts.length > 1 ? (
              <div className="space-y-1.5">
                <span className="text-zinc-400 block">Akun Game</span>
                <div className="space-y-1">
                  {completedOrder.accounts.map((acc) => (
                    <div
                      key={acc.game}
                      className="flex justify-between gap-3 text-xs sm:text-sm"
                    >
                      <span className="text-zinc-400">{acc.game}</span>
                      <span className="text-zinc-100 font-poppins-medium text-right tabular-nums">
                        {acc.uid} ({acc.server}) · {acc.loginMethod}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between">
                  <span className="text-zinc-400">UID & Server</span>
                  <span className="text-zinc-100 font-poppins-medium tabular-nums">
                    {completedOrder.order.uid} ({completedOrder.order.server})
                  </span>
                </div>

                {completedOrder.order.loginMethod && (
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Login & Jam Aman</span>
                    <span className="text-zinc-100 font-poppins-medium text-right">
                      {completedOrder.order.loginMethod} / {completedOrder.order.safePlayHours}
                    </span>
                  </div>
                )}
              </>
            )}

            <div className="flex justify-between">
              <span className="text-zinc-400">Metode Bayar</span>
              <span className="text-zinc-100 font-poppins-medium">
                {completedOrder.order.paymentMethod || "QRIS"}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-zinc-400">Layanan Joki</span>
              <span className="text-zinc-100 font-poppins-medium text-right">
                {completedOrder.order.item}
              </span>
            </div>

            <div className="flex justify-between pt-3 border-t border-zinc-800 text-base font-poppins-semi text-white">
              <span>Total Bayar</span>
              <span className="tabular-nums">
                {formatIDR(completedOrder.order.amount)}
              </span>
            </div>
          </div>

          {(completedOrder.order.paymentMethod || "QRIS") === "QRIS" && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-center space-y-3">
              <div className="flex items-center justify-center gap-1.5 text-xs font-poppins-semi text-zinc-200">
                <QrCode className="w-4 h-4 text-emerald-400" />
                <span>Scan QRIS Resmi TOKO SAYNOTE</span>
              </div>
              <img
                src="/images/qris-saynote.jpg"
                alt="QRIS TOKO SAYNOTE"
                className="w-56 sm:w-64 h-auto mx-auto rounded-lg bg-white p-2 border border-zinc-700"
              />
              <p className="text-[11px] text-zinc-400">
                NMID: ID1023258891473 · Bebas Biaya Admin (Rp 0)
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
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
                  className="ui-btn-secondary h-8 px-3 text-xs gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Nominal</span>
                </button>
                <a
                  href="/images/qris-saynote.jpg"
                  download="QRIS-TOKO-SAYNOTE.jpg"
                  className="ui-btn-secondary h-8 px-3 text-xs gap-1.5"
                >
                  <DownloadSimple className="w-3.5 h-3.5" />
                  <span>Unduh QRIS</span>
                </a>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <a
              href={completedOrder.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 ui-btn-primary h-10 text-sm gap-2"
            >
              <WhatsappLogo className="w-4 h-4" />
              <span>Buka WhatsApp Admin</span>
            </a>
            <Link
              href={`/cek-order?id=${encodeURIComponent(completedOrder.order.id)}`}
              className="ui-btn-secondary h-10 px-4 text-sm gap-2"
            >
              <UserCircle className="w-4 h-4" />
              <span>Lacak Pesanan</span>
            </Link>
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-zinc-300 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>
              Demi keamanan, sampaikan detail login/OTP akun game{" "}
              <strong className="text-white font-poppins-medium">
                hanya di chat WhatsApp resmi Admin
              </strong>
              .
            </span>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-[#111114] border border-zinc-800/80 rounded-xl p-12 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center justify-center mb-4">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-poppins-semi text-zinc-100 mb-1.5">
            Keranjang Belanja Kosong
          </h3>
          <p className="text-sm text-zinc-400 mb-6 max-w-sm leading-relaxed">
            Belum ada item yang dipilih. Yuk jelajahi katalog item dan top-up favoritmu!
          </p>
          <Link href="/home" className="ui-btn-primary px-6">
            Mulai Belanja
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
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-2 min-w-0">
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
                    <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400 font-poppins-medium flex-shrink-0">
                      {group.list.length} layanan
                    </span>
                  </div>

                  <div className="flex flex-col gap-3">
                    {group.list.map((it) => (
                      <Item
                        key={it.id}
                        id={it.id}
                        name={it.name}
                        game={it.game}
                        price={it.price}
                        unitLabel={it.unitLabel}
                        image={it.image}
                        initialQuantity={it.qty}
                        onDelete={(id) =>
                          setCartConfirm({
                            title: "Hapus Layanan dari Keranjang?",
                            description: `Layanan "${it.name}" akan dihapus dari keranjang belanja Anda.`,
                            confirmLabel: "Ya, Hapus Item",
                            onConfirm: () => {
                              dispatch(removeFromCart(id));
                              dispatch(
                                pushToast({
                                  message: `${it.name} dihapus dari keranjang`,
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
                    ))}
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
