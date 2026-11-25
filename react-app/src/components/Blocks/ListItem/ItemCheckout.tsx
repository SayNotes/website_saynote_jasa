"use client";

import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import ItemPrice from "./ItemPrice";
import CouponTicketSection, {
  CouponData,
  calculateCouponDiscount,
} from "./CouponTicket";
import AppImage from "@/components/Elements/AppImage";
import {
  WhatsappLogo as MessageCircle,
  UserCheck,
  QrCode,
  ShieldCheck,
  GameController,
} from "@phosphor-icons/react/dist/ssr";
import {
  CartItemState,
  StoreOrder,
  useAppDispatch,
  useAppSelector,
  clearCart,
  createOrder,
  incrementCouponUsage,
  pushToast,
} from "@/store/ReduxProvider";
import {
  placeValidatedOrderDb,
  readLocalUidPrefs,
  saveLocalUidPrefs,
} from "@/lib/supabase/api";
import { saveRecentLocalInvoice } from "@/lib/localInvoices";

export interface CheckoutGameAccount {
  game: string;
  uid: string;
  server: string;
  loginMethod: string;
}

export interface CompletedOrderSummary {
  order: StoreOrder;
  waUrl: string;
  accounts: CheckoutGameAccount[];
}

interface ItemCheckoutProps {
  items?: CartItemState[];
  subTotal?: number;
  discount?: number;
  waNumber: string;
  onOrderSuccess?: (summary: CompletedOrderSummary) => void;
}

const GAME_ICON: Record<string, string> = {
  "Wuthering Waves": "/images/wuwa-icon.jpg",
  "Genshin Impact": "/images/54795ec619ebda94c86d00184861c96f.webp",
  "Honkai Star Rail": "/images/e52da5a31de788599378924f0e639557.webp",
  "Arknights: Endfield": "/images/endfield-icon.jpg",
};

const getDefaultGameAccount = (
  gameName: string
): { uid: string; server: string; loginMethod: string } => {
  if (gameName === "Wuthering Waves") {
    return { uid: "", server: "SEA", loginMethod: "Kuro Games Account" };
  }
  if (gameName === "Arknights: Endfield") {
    return { uid: "", server: "Global", loginMethod: "Gryphline Account" };
  }
  return { uid: "", server: "Asia", loginMethod: "HoYoverse Account" };
};

const getServerOptionsForGame = (gameName: string): string[] => {
  if (gameName === "Wuthering Waves") {
    return ["SEA", "Asia", "America", "Europe", "TW, HK, MO"];
  }
  if (gameName === "Arknights: Endfield") {
    return ["Global", "Asia", "America", "Europe"];
  }
  return ["Asia", "America", "Europe", "TW, HK, MO"];
};

const getLoginOptionsForGame = (gameName: string): string[] => {
  if (gameName === "Wuthering Waves") {
    return ["Kuro Games Account", "Google Login", "QR Code Login"];
  }
  if (gameName === "Arknights: Endfield") {
    return ["Gryphline Account", "Google Login", "QR Code Login"];
  }
  return ["HoYoverse Account", "Google Login", "QR Code Login"];
};

const requiresNineDigitUid = (gameName: string): boolean =>
  gameName === "Honkai Star Rail" ||
  gameName === "Genshin Impact" ||
  gameName === "Wuthering Waves";

const normalizeWhatsappNumber = (raw: string): string => {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
};

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const ItemCheckout: React.FC<ItemCheckoutProps> = ({
  items = [],
  subTotal = 0,
  discount = 0,
  waNumber,
  onOrderSuccess,
}) => {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);

  const [mounted, setMounted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [gameAccounts, setGameAccounts] = useState<
    Record<string, { uid: string; server: string; loginMethod: string }>
  >({});
  const [safePlayHours, setSafePlayHours] = useState("22:00 – 07:00 WIB");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [requestNotes, setRequestNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponData | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [showQrisPreview, setShowQrisPreview] = useState(false);

  useEffect(() => {
    setMounted(true);
    const prefs = readLocalUidPrefs();
    if (prefs.savedWhatsapp) {
      setCustomerWhatsapp((prev) => prev || prefs.savedWhatsapp || "");
    }
  }, []);

  const distinctGames = useMemo(() => {
    const list = Array.from(
      new Set(items.map((it) => it.game).filter(Boolean))
    );
    return list.length > 0 ? list : ["Honkai Star Rail"];
  }, [items]);

  const gameItemCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    items.forEach((it) => {
      const key = it.game || "Honkai Star Rail";
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [items]);

  const primaryGame = distinctGames[0];
  const secondaryGames = distinctGames.slice(1);
  const distinctGamesKey = distinctGames.join("|");

  // Sinkronkan state akun setiap daftar game di keranjang berubah
  useEffect(() => {
    setGameAccounts((prev) => {
      let changed = false;
      const next = { ...prev };
      distinctGames.forEach((g, idx) => {
        if (!next[g]) {
          const def = getDefaultGameAccount(g);
          if (idx === 0 && authUser?.savedUid) {
            def.uid = authUser.savedUid;
            if (authUser.savedServer) {
              def.server = authUser.savedServer;
            }
          }
          next[g] = def;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [distinctGamesKey, authUser?.savedUid, authUser?.savedServer]);

  const updateGameAccount = (
    gameName: string,
    patch: Partial<{ uid: string; server: string; loginMethod: string }>
  ) => {
    setGameAccounts((prev) => ({
      ...prev,
      [gameName]: {
        ...(prev[gameName] || getDefaultGameAccount(gameName)),
        ...patch,
      },
    }));
    if (errorMsg) setErrorMsg("");
  };

  const getAccountForGame = (gameName: string) =>
    gameAccounts[gameName] || getDefaultGameAccount(gameName);

  const sub = Number(subTotal);
  const promoDis = Number(discount);
  const couponDis = calculateCouponDiscount(appliedCoupon, sub);
  const totalDiscount = promoDis + couponDis;
  const afterDiscount = sub - totalDiscount < 0 ? 0 : sub - totalDiscount;
  const paymentFee = 0;
  const total = afterDiscount;

  useEffect(() => {
    if (!authUser && appliedCoupon) {
      setAppliedCoupon(null);
    }
  }, [authUser, appliedCoupon]);

  useEffect(() => {
    if (appliedCoupon && sub < appliedCoupon.minSubtotal) {
      setAppliedCoupon(null);
    }
  }, [sub, appliedCoupon]);

  const validateGameUid = (gameName: string, rawUid: string): string | null => {
    const clean = rawUid.trim();
    const nineDigits = requiresNineDigitUid(gameName);
    if (!clean) {
      return `Masukkan User ID (UID) akun ${gameName} Anda terlebih dahulu.`;
    }
    if (nineDigits && !/^\d{9}$/.test(clean)) {
      return `UID ${gameName} harus terdiri dari tepat 9 digit angka (contoh: 801234912).`;
    }
    if (!nineDigits && !/^[A-Za-z0-9]{6,14}$/.test(clean)) {
      return `UID ${gameName} harus terdiri dari 6–14 karakter huruf/angka tanpa spasi.`;
    }
    return null;
  };

  const handleOpenCheckout = () => {
    for (const g of distinctGames) {
      const acc = getAccountForGame(g);
      const err = validateGameUid(g, acc.uid);
      if (err) {
        setErrorMsg(err);
        return;
      }
    }
    setErrorMsg("");
    setShowModal(true);
  };

  const buildWhatsAppUrl = (
    invoiceId: string,
    accounts: CheckoutGameAccount[],
    finalSub = sub,
    finalDiscount = totalDiscount,
    finalTotal = total
  ) => {
    const itemLines = items
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.name} (${it.game}) x${it.qty} = ${formatIDR(
            it.price * it.qty
          )}`
      )
      .join("\n");

    const accountLines = accounts.map(
      (acc) =>
        `- *${acc.game}:* UID ${acc.uid} (${acc.server}) · ${acc.loginMethod}`
    );

    const messageLines = [
      `Halo Admin SAYNOTE JOKI, saya ingin order Jasa Joki:`,
      ``,
      `*Invoice:* ${invoiceId}`,
      `*Data Akun Game:*`,
      ...accountLines,
      `*Jam Aman Login:* ${safePlayHours}`,
      `*Catatan / Pantangan:* ${requestNotes.trim() || "Tidak ada catatan khusus"}`,
      `*Metode Bayar:* QRIS All-Payment (Bebas Biaya Admin Rp 0)`,
      ``,
      `*Daftar Layanan Joki:*`,
      itemLines,
      ``,
      `Sub Total: ${formatIDR(finalSub)}`,
      `Total Potongan: -${formatIDR(finalDiscount)}`,
    ];

    if (appliedCoupon) {
      messageLines.push(`Kode Kupon: ${appliedCoupon.code}`);
    }

    messageLines.push(`*Total Bayar: ${formatIDR(finalTotal)}*`);
    messageLines.push(``);
    messageLines.push(
      `_Untuk keamanan, informasi login akun game saya berikan langsung di chat WA Admin ini ya kak._`
    );

    return `https://wa.me/${waNumber}?text=${encodeURIComponent(
      messageLines.join("\n")
    )}`;
  };

  const handleConfirmOrder = async () => {
    if (submittingOrder) return;
    setSubmittingOrder(true);
    setErrorMsg("");

    const waWindow =
      typeof window !== "undefined" ? window.open("about:blank", "_blank") : null;

    try {
      const accounts: CheckoutGameAccount[] = distinctGames.map((g) => {
        const acc = getAccountForGame(g);
        return {
          game: g,
          uid: acc.uid.trim(),
          server: acc.server,
          loginMethod: acc.loginMethod,
        };
      });

      const primaryAcc = accounts[0];
      const customerLabel =
        authUser?.username || `Guest_${primaryAcc.uid.slice(-4)}`;

      const extraNotesText = accounts
        .slice(1)
        .map(
          (acc) =>
            `[Akun ${acc.game}: UID ${acc.uid} (${acc.server}, ${acc.loginMethod})]`
        )
        .join(" ");
      const combinedNotes = [requestNotes.trim(), extraNotesText]
        .filter(Boolean)
        .join(" | ");

      const cleanBuyerWa = normalizeWhatsappNumber(customerWhatsapp);
      if (cleanBuyerWa) {
        saveLocalUidPrefs({ savedWhatsapp: customerWhatsapp.trim() });
      }

      const created = await placeValidatedOrderDb({
        customerName: customerLabel,
        userEmail: authUser?.email,
        customerWhatsapp: cleanBuyerWa || undefined,
        gameUid: primaryAcc.uid,
        gameServer: primaryAcc.server,
        loginMethod: primaryAcc.loginMethod,
        safePlayHours,
        notes: combinedNotes || undefined,
        paymentMethod: "QRIS",
        couponCode: appliedCoupon?.code,
        items: items.map((it) => ({
          id: it.id,
          productId: it.productId ?? it.id,
          variantId: it.variantId,
          name: it.name,
          qty: it.qty,
        })),
      });

      const invoiceId = created.invoice_code;
      const waUrl = buildWhatsAppUrl(
        invoiceId,
        accounts,
        Number(created.subtotal),
        Number(created.discount_amount),
        Number(created.amount)
      );

      if (waWindow && !waWindow.closed) {
        waWindow.location.href = waUrl;
      }

      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");

      const newOrder: StoreOrder = {
        id: invoiceId,
        customer: customerLabel,
        uid: primaryAcc.uid,
        server: primaryAcc.server,
        game: created.game || items[0]?.game || "Wuthering Waves",
        item: created.item_summary,
        itemsDetail: created.items,
        subTotal: Number(created.subtotal),
        discount: Number(created.discount_amount),
        couponCode: created.coupon_code || undefined,
        paymentMethod: "QRIS",
        paymentFee: Number(created.payment_fee),
        amount: Number(created.amount),
        status: "WaitingPayment",
        date: `Hari ini, ${hh}:${mm}`,
        userEmail: authUser?.email,
        customerWhatsapp: cleanBuyerWa || undefined,
        loginMethod: primaryAcc.loginMethod,
        safePlayHours,
        requestNotes: combinedNotes || undefined,
        workerId: created.worker_id ?? undefined,
        workerName: created.worker_name ?? undefined,
        workerCommission:
          created.worker_commission !== null &&
          created.worker_commission !== undefined
            ? Number(created.worker_commission)
            : undefined,
        progressNote:
          "Pesanan diterima, menunggu konfirmasi pembayaran & koordinasi login di WhatsApp.",
        deadline: "Sesuai estimasi layanan",
        proofImages: [],
      };

      dispatch(createOrder(newOrder));
      saveRecentLocalInvoice({
        invoice: invoiceId,
        game: newOrder.game,
        item: newOrder.item,
        date: newOrder.date,
      });

      if (appliedCoupon && created.coupon_code) {
        dispatch(incrementCouponUsage(appliedCoupon.code));
      }

      dispatch(
        pushToast({
          message: `Pesanan ${invoiceId} berhasil dicatat!`,
          type: "success",
        })
      );

      setShowModal(false);
      setAppliedCoupon(null);
      dispatch(clearCart());
      onOrderSuccess?.({ order: newOrder, waUrl, accounts });
    } catch (err) {
      if (waWindow && !waWindow.closed) {
        waWindow.close();
      }
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memproses pesanan. Silakan coba lagi.";
      setErrorMsg(msg);
      dispatch(pushToast({ message: msg, type: "error" }));
      setShowModal(false);
    } finally {
      setSubmittingOrder(false);
    }
  };

  const checkoutSummaryAccounts: CheckoutGameAccount[] = distinctGames.map(
    (g) => {
      const acc = getAccountForGame(g);
      return {
        game: g,
        uid: acc.uid.trim(),
        server: acc.server,
        loginMethod: acc.loginMethod,
      };
    }
  );

  return (
    <div className="w-full bg-[#111114] border border-zinc-800/90 p-5 sm:p-6 flex flex-col gap-5 rounded-xl">
      {/* Bagian 1: Header & Kartu Data Akun per Game */}
      <div className="space-y-3.5 text-left">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-800/80">
          <div className="flex items-center gap-2 min-w-0">
            <GameController className="w-4 h-4 text-zinc-400 flex-shrink-0" />
            <h3 className="text-base font-poppins-semi text-zinc-100 tracking-tight truncate">
              Data Akun Game
            </h3>
            {distinctGames.length > 1 && (
              <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 text-[11px] font-poppins-medium flex-shrink-0">
                {distinctGames.length} Game
              </span>
            )}
          </div>
          {authUser?.savedUid && (
            <button
              type="button"
              onClick={() => {
                updateGameAccount(primaryGame, {
                  uid: authUser.savedUid || "",
                  ...(authUser.savedServer
                    ? { server: authUser.savedServer }
                    : {}),
                });
              }}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white font-poppins-medium transition-colors flex-shrink-0"
              title="Isi dari profil tersimpan"
            >
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>Isi dari Profil</span>
            </button>
          )}
        </div>

        {/* Kartu Akun Simetris untuk Setiap Game di Keranjang */}
        <div className="space-y-3">
          {distinctGames.map((gameName) => {
            const acc = getAccountForGame(gameName);
            const isNine = requiresNineDigitUid(gameName);
            const serverOptions = getServerOptionsForGame(gameName);
            const loginOptions = getLoginOptionsForGame(gameName);
            const itemCount = gameItemCounts[gameName] || 1;
            const iconSrc =
              GAME_ICON[gameName] ||
              "/images/e52da5a31de788599378924f0e639557.webp";

            return (
              <div
                key={gameName}
                className="rounded-lg bg-zinc-950/90 border border-zinc-800/90 p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-zinc-800/70">
                  <div className="flex items-center gap-2 min-w-0">
                    <AppImage
                      src={iconSrc}
                      alt={gameName}
                      width={24}
                      height={24}
                      sizes="24px"
                      className="w-6 h-6 rounded object-cover border border-zinc-700 flex-shrink-0"
                    />
                    <span className="text-xs sm:text-[13px] font-poppins-semi text-zinc-100 truncate">
                      {gameName}
                    </span>
                  </div>
                  <span className="text-[11px] text-zinc-400 flex-shrink-0">
                    {itemCount} layanan
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] text-zinc-400 font-poppins-medium mb-1">
                      User ID (UID)
                    </label>
                    <input
                      type="text"
                      inputMode={isNine ? "numeric" : "text"}
                      value={acc.uid}
                      onChange={(e) =>
                        updateGameAccount(gameName, { uid: e.target.value })
                      }
                      placeholder={
                        isNine ? "9 digit (mis. 801234912)" : "6–14 karakter UID"
                      }
                      className="w-full h-10 px-3 text-sm rounded-md bg-[#111114] border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors tabular-nums"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-zinc-400 font-poppins-medium mb-1">
                      Server
                    </label>
                    <select
                      value={acc.server}
                      onChange={(e) =>
                        updateGameAccount(gameName, { server: e.target.value })
                      }
                      className="w-full h-10 px-2.5 text-sm rounded-md bg-[#111114] border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500 transition-colors"
                    >
                      {serverOptions.map((srv) => (
                        <option key={srv} value={srv}>
                          {srv}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-400 font-poppins-medium mb-1">
                    Metode Login Akun
                  </label>
                  <select
                    value={acc.loginMethod}
                    onChange={(e) =>
                      updateGameAccount(gameName, {
                        loginMethod: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 text-sm rounded-md bg-[#111114] border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500 transition-colors"
                  >
                    {loginOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-zinc-500 mt-1.5">
                    {isNine
                      ? `Format UID ${gameName}: tepat 9 digit angka.`
                      : `Format UID ${gameName}: 6–14 karakter tanpa spasi.`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {secondaryGames.length === 0 && (
          <p className="text-[11px] text-zinc-500 leading-relaxed">
            Beli joki untuk 2 game atau lebih sekaligus? Kolom UID akan otomatis muncul terpisah per game.
          </p>
        )}

        {/* Koordinasi Jadwal & Kontak Pembeli */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
              Jam Aman Login
            </label>
            <select
              value={safePlayHours}
              onChange={(e) => setSafePlayHours(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500 transition-colors"
            >
              <option value="22:00 – 07:00 WIB">22:00 – 07:00 WIB (Malam)</option>
              <option value="09:00 – 17:00 WIB">09:00 – 17:00 WIB (Siang)</option>
              <option value="18:00 – 22:00 WIB">18:00 – 22:00 WIB (Sore)</option>
              <option value="Bebas (Konfirmasi WA dulu)">
                Bebas (Konfirmasi WA)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
              Nomor WhatsApp Pembeli
            </label>
            <input
              type="tel"
              value={customerWhatsapp}
              onChange={(e) => setCustomerWhatsapp(e.target.value)}
              placeholder="Contoh: 081234567890"
              className="w-full h-10 px-3.5 text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
            Catatan / Pantangan Joki (Opsional)
          </label>
          <textarea
            rows={2}
            value={requestNotes}
            onChange={(e) => setRequestNotes(e.target.value)}
            placeholder="Contoh: Jangan pakai Fragile Resin, jangan gacha banner, fokus farming artifact..."
            className="w-full px-3.5 py-2 text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
          />
        </div>
      </div>

      {/* Bagian 2: Pembayaran Tunggal QRIS All-Payment (Tanpa Gateway) */}
      <div className="space-y-2.5 pt-4 border-t border-zinc-800/80 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-poppins-semi text-zinc-100">
            <QrCode className="w-4 h-4 text-emerald-400" />
            <span>Metode Pembayaran</span>
          </span>
          <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-poppins-medium">
            Biaya Admin Rp 0
          </span>
        </div>

        <div className="rounded-lg bg-zinc-950 border border-zinc-800/90 p-3.5 space-y-2.5">
          <div className="space-y-1">
            <p className="text-xs sm:text-[13px] font-poppins-semi text-zinc-100">
              QRIS Resmi TOKO SAYNOTE (All-Payment)
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Mendukung scan dari DANA, GoPay, OVO, ShopeePay, SeaBank, BCA, Mandiri, BRI, dan seluruh M-Banking tanpa biaya tambahan.
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800/70 text-xs">
            <span className="text-zinc-500 tabular-nums">
              NMID: ID1023258891473
            </span>
            <button
              type="button"
              onClick={() => setShowQrisPreview((prev) => !prev)}
              className="text-zinc-200 hover:text-white font-poppins-semi underline underline-offset-2 flex-shrink-0"
            >
              {showQrisPreview ? "Tutup QRIS" : "Lihat QRIS"}
            </button>
          </div>

          {showQrisPreview && (
            <div className="pt-2 text-center space-y-2 border-t border-zinc-800/70">
              <img
                src="/images/qris-saynote.jpg"
                alt="QRIS TOKO SAYNOTE"
                className="w-48 h-auto mx-auto rounded-lg bg-white p-1.5 border border-zinc-700"
              />
              <p className="text-[11px] text-zinc-400">
                Scan setelah konfirmasi pesanan sesuai Total Pembayaran.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bagian 3: Kupon & Ringkasan Nominal */}
      <CouponTicketSection
        subTotal={sub}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
      />

      <div className="flex flex-col w-full font-poppins-regular gap-2.5 pt-4 border-t border-zinc-800/80">
        <div className="flex justify-between items-center">
          <span className="text-zinc-400 text-sm">Sub Total</span>
          <ItemPrice className="text-zinc-200">{sub}</ItemPrice>
        </div>
        {promoDis > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-zinc-400 text-sm">Diskon Promo</span>
            <ItemPrice negative className="text-emerald-400">
              {promoDis}
            </ItemPrice>
          </div>
        )}
        {appliedCoupon && couponDis > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-zinc-200 text-sm font-poppins-medium">
              Kupon ({appliedCoupon.code})
            </span>
            <ItemPrice negative className="text-emerald-400">
              {couponDis}
            </ItemPrice>
          </div>
        )}
        <div className="flex justify-between items-center">
          <span className="text-zinc-400 text-sm">Biaya Admin (QRIS)</span>
          <span className="text-xs font-poppins-medium text-emerald-400">
            Gratis (Rp 0)
          </span>
        </div>
        <div className="flex justify-between items-center pt-3.5 mt-1 border-t border-zinc-800/80 font-poppins-semi">
          <span className="text-zinc-100 text-base">Total Pembayaran</span>
          <ItemPrice className="text-white text-lg">{total}</ItemPrice>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300 font-poppins-medium text-left">
          {errorMsg}
        </div>
      )}

      <button
        type="button"
        onClick={handleOpenCheckout}
        className="ui-btn-primary h-11 w-full gap-2 text-sm"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Lanjut Checkout via WhatsApp</span>
      </button>

      {/* Modal Konfirmasi & Keamanan Sebelum ke WhatsApp */}
      {mounted &&
        showModal &&
        createPortal(
          <div
            className="fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-[120] px-4 py-6 overflow-y-auto"
            onClick={() => {
              if (!submittingOrder) setShowModal(false);
            }}
          >
            <div
              className="bg-[#121215] border border-zinc-800 text-zinc-100 p-5 sm:p-6 rounded-xl shadow-2xl max-w-md w-full text-left space-y-4 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <h4 className="text-lg font-poppins-semi text-white">
                  Konfirmasi &amp; Keamanan Akun
                </h4>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Periksa data UID di bawah ini sebelum diarahkan ke WhatsApp Admin.
                </p>
              </div>

              {/* Ringkasan Akun Game & Nominal */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3.5 space-y-2.5 text-xs">
                <div className="space-y-2">
                  {checkoutSummaryAccounts.map((acc) => (
                    <div
                      key={acc.game}
                      className="flex items-start justify-between gap-3"
                    >
                      <span className="text-zinc-400">{acc.game}</span>
                      <span className="text-zinc-100 font-poppins-medium text-right tabular-nums">
                        {acc.uid} ({acc.server}) · {acc.loginMethod}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-zinc-800 text-sm font-poppins-semi text-white">
                  <span>Total Bayar (QRIS · Rp 0)</span>
                  <span className="tabular-nums">{formatIDR(total)}</span>
                </div>
              </div>

              {/* Pesan Keamanan Akun Game */}
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3.5 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-poppins-semi text-emerald-300">
                    Demi Keamanan Akun Game Anda
                  </p>
                  <p className="text-xs text-zinc-200 leading-relaxed">
                    Website ini tidak pernah meminta Email, Password, maupun kode OTP. Silakan berikan informasi login akun game{" "}
                    <strong className="text-white font-poppins-semi">
                      hanya melalui chat WhatsApp resmi Admin
                    </strong>{" "}
                    yang terbuka setelah ini.
                  </p>
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={submittingOrder}
                  onClick={() => setShowModal(false)}
                  className="flex-1 ui-btn-secondary h-10 text-sm"
                >
                  Periksa Lagi
                </button>
                <button
                  type="button"
                  disabled={submittingOrder}
                  onClick={handleConfirmOrder}
                  className="flex-1 ui-btn-primary h-10 text-sm gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {submittingOrder ? "Memproses..." : "Mengerti & Lanjut ke WA"}
                  </span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ItemCheckout;
