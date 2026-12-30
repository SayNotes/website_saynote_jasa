"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import ProofGalleryModal from "@/components/Elements/ProofGalleryModal";
import OrderItemsList, { parseOrderItems } from "@/components/Elements/OrderItemsView";
import ConfirmDialog from "@/components/Elements/ConfirmDialog";
import {
  UserCircle,
  FloppyDisk as Save,
  SignOut as LogOut,
  CheckCircle as CheckCircle2,
  Clock,
  XCircle,
  PlayCircle,
  Hourglass,
  SquaresFour as LayoutDashboard,
  GameController as Gamepad2,
  Receipt as ReceiptText,
  Images,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  useHydrated,
  updateUserProfile,
  logoutUser,
  pushToast,
  StoreOrder,
  OrderStatus,
} from "@/store/ReduxProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  fetchUserPersonalOrders,
  readLocalUidPrefs,
  saveLocalUidPrefs,
} from "@/lib/supabase/api";

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const renderStatusBadge = (status: OrderStatus) => {
  if (status === "Completed") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-xs font-poppins-medium">
        <CheckCircle2 className="w-3.5 h-3.5" weight="fill" />
        Selesai
      </span>
    );
  }
  if (status === "InProgress") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-sky-500/10 border-sky-500/30 text-sky-400 text-xs font-poppins-medium">
        <PlayCircle className="w-3.5 h-3.5" weight="fill" />
        Dikerjakan
      </span>
    );
  }
  if (status === "Queued") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-amber-500/10 border-amber-500/30 text-amber-400 text-xs font-poppins-medium">
        <Hourglass className="w-3.5 h-3.5" />
        Antrian
      </span>
    );
  }
  if (status === "Cancelled") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-rose-500/10 border-rose-500/30 text-rose-400 text-xs font-poppins-medium">
        <XCircle className="w-3.5 h-3.5" weight="fill" />
        Batal
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-zinc-800 border-zinc-700 text-zinc-300 text-xs font-poppins-medium">
      <Clock className="w-3.5 h-3.5" />
      Menunggu Bayar
    </span>
  );
};

const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { navigate } = useInstantNav();
  const authUser = useAppSelector((s) => s.auth.user);
  const allOrders = useAppSelector((s) => s.catalog.orders);
  const hydrated = useHydrated();

  const [savedWhatsapp, setSavedWhatsapp] = useState("");
  const [favoriteGame, setFavoriteGame] = useState("Wuthering Waves");
  const [savedNotice, setSavedNotice] = useState(false);
  const [proofModalOrder, setProofModalOrder] = useState<StoreOrder | null>(
    null
  );
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const prefs = readLocalUidPrefs();
    if (prefs.savedWhatsapp) {
      setSavedWhatsapp(prefs.savedWhatsapp);
    }
    if (authUser?.favoriteGame) {
      setFavoriteGame(authUser.favoriteGame);
    } else if (prefs.favoriteGame) {
      setFavoriteGame(prefs.favoriteGame);
    }
  }, [authUser]);

  const user = hydrated ? authUser : null;
  const [personalOrders, setPersonalOrders] = useState<StoreOrder[]>([]);

  useEffect(() => {
    if (!user?.email) {
      setPersonalOrders([]);
      return;
    }
    let active = true;
    fetchUserPersonalOrders(user.email)
      .then((rows) => {
        if (active) setPersonalOrders(rows);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.email]);

  void allOrders;

  const handleSaveProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanWa = savedWhatsapp.trim();
    saveLocalUidPrefs({
      savedWhatsapp: cleanWa,
      favoriteGame,
    });
    dispatch(updateUserProfile({ favoriteGame }));
    dispatch(
      pushToast({
        message: "Kontak WhatsApp & preferensi berhasil disimpan",
        type: "success",
      })
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    dispatch(logoutUser());
    setConfirmLogoutOpen(false);
    dispatch(pushToast({ message: "Anda telah keluar dari akun", type: "info" }));
    setLoggingOut(false);
    navigate("/home");
  };

  return (
    <div className="min-h-screen bg-page text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        {!user ? (
          <div className="bg-card border border-zinc-800/90 rounded-xl p-10 max-w-md mx-auto text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-200">
              <UserCircle className="w-7 h-7" />
            </div>
            <h2 className="text-lg sm:text-xl font-poppins-semi text-fg">
              Masuk ke Akun Kamu
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Login untuk menyimpan kontak WhatsApp, mengakses riwayat invoice secara permanen, serta memantau bukti screenshot pengerjaan secara real-time.
            </p>
            <div className="flex pt-2">
              <Link href="/login" className="ui-btn-primary w-full">
                Masuk dengan Google
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Title>Profil Akun &amp; Riwayat Pesanan</Title>
                <p className="text-sm text-zinc-400 mt-1">
                  Simpan nomor WhatsApp aktif dan pantau seluruh progres serta bukti screenshot joki Anda.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {user.role === "Admin" && (
                  <Link
                    href="/dashboard"
                    className="ui-btn-secondary h-10 px-3.5 text-sm gap-1.5"
                  >
                    <LayoutDashboard className="w-4 h-4 text-orange-400" />
                    <span>Dashboard Admin</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmLogoutOpen(true)}
                  className="h-10 px-3.5 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white text-sm font-poppins-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Kartu Info & Form UID Favorit */}
              <div className="lg:col-span-1 bg-card border border-zinc-800/90 rounded-xl p-5 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-zinc-800">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.username}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-cover border border-zinc-700 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 flex items-center justify-center flex-shrink-0">
                      <UserCircle className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-base font-poppins-semi text-fg truncate">
                      {user.username}
                    </p>
                    <p className="text-xs text-zinc-400 truncate">
                      {user.email}
                    </p>
                  </div>
                  <span className="ml-auto text-xs px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-300 font-poppins-medium">
                    {user.role}
                  </span>
                </div>

                <form
                  onSubmit={handleSaveProfile}
                  className="space-y-3.5 text-sm"
                >
                  <div>
                    <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                      Nomor WhatsApp Aktif
                    </label>
                    <input
                      type="tel"
                      placeholder="Contoh: 081234567890"
                      value={savedWhatsapp}
                      onChange={(e) => setSavedWhatsapp(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                      Game Favorit Utama
                    </label>
                    <select
                      value={favoriteGame}
                      onChange={(e) => setFavoriteGame(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                    >
                      <option value="Wuthering Waves">Wuthering Waves</option>
                      <option value="Honkai Star Rail">Honkai Star Rail</option>
                      <option value="Genshin Impact">Genshin Impact</option>
                      <option value="Arknights: Endfield">
                        Arknights: Endfield
                      </option>
                    </select>
                  </div>

                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Anda bebas memesan untuk banyak akun game berbeda — detail akun dikoordinasikan langsung di WhatsApp Admin setiap pesanan.
                  </p>

                  <button
                    type="submit"
                    className="ui-btn-primary w-full h-10 text-sm gap-2 mt-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Kontak Profil</span>
                  </button>

                  {savedNotice && (
                    <p className="text-xs text-emerald-400 text-center font-poppins-medium">
                      Kontak tersimpan! Otomatis dikirim ke admin saat checkout.
                    </p>
                  )}
                </form>
              </div>

              {/* Tracking Progres Order Joki Pribadi */}
              <div className="lg:col-span-2 bg-card border border-zinc-800/90 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
                  <h3 className="text-base font-poppins-semi text-fg flex items-center gap-2">
                    <ReceiptText className="w-4 h-4 text-zinc-400" />
                    <span>Order Joki Saya ({personalOrders.length})</span>
                  </h3>
                  <Link
                    href="/riwayat"
                    className="text-sm text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"
                  >
                    Lihat Live Antrian →
                  </Link>
                </div>

                {personalOrders.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <div className="w-10 h-10 mx-auto rounded-md bg-zinc-900 border border-zinc-800 text-zinc-500 flex items-center justify-center">
                      <Gamepad2 className="w-5 h-5" />
                    </div>
                    <p className="text-sm text-zinc-400">
                      Belum ada riwayat invoice pesanan joki tercatat pada akun Anda.
                    </p>
                    <Link
                      href="/home"
                      className="ui-btn-primary h-10 px-5 text-sm inline-flex"
                    >
                      Order Joki Sekarang
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-800">
                    {personalOrders.map((o) => {
                      const hasProofs = Boolean(
                        o.proofImages && o.proofImages.length > 0
                      );
                      const stages: Array<{ key: OrderStatus; label: string }> = [
                        { key: "WaitingPayment", label: "Bayar" },
                        { key: "Queued", label: "Antrian" },
                        { key: "InProgress", label: "Dikerjakan" },
                        { key: "Completed", label: "Selesai" },
                      ];
                      const currentIdx = stages.findIndex(
                        (s) => s.key === o.status
                      );
                      const parsed = parseOrderItems(o);

                      return (
                        <div key={o.id} className="p-5 space-y-3.5">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3">
                            <div className="space-y-0.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-price text-xs text-brand">
                                  {o.id}
                                </span>
                                <span className="text-xs text-zinc-500">
                                  {o.game}
                                  {o.uid &&
                                  o.uid !== "-" &&
                                  o.uid !== "Koordinasi WA"
                                    ? ` / UID ${o.uid} (${o.server})`
                                    : ` / ${o.date}`}
                                </span>
                              </div>
                              <h4 className="text-base font-poppins-semi text-fg leading-snug">
                                {parsed.title}
                              </h4>
                              <p className="text-xs text-zinc-400">
                                {o.workerName
                                  ? `Penjoki: ${o.workerName}`
                                  : "Penjoki belum ditugaskan"}
                                {parsed.totalCount > 1
                                  ? ` · ${parsed.totalCount} layanan`
                                  : ""}
                                {o.deadline ? ` / ${o.deadline}` : ""}
                              </p>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1.5 flex-shrink-0">
                              {renderStatusBadge(o.status)}
                              <span className="font-price text-sm text-fg">
                                {formatIDR(o.amount)}
                              </span>
                            </div>
                          </div>

                          {/* Tahap Pengerjaan (Tanpa Persentase) */}
                          {o.status !== "Cancelled" && (
                            <div className="grid grid-cols-4 gap-2">
                              {stages.map((st, idx) => {
                                const isDone = currentIdx >= idx;
                                const isCurrent = currentIdx === idx;
                                return (
                                  <div
                                    key={st.key}
                                    className={`px-2.5 py-2 rounded-md border text-center text-xs font-poppins-medium transition-colors ${
                                      isCurrent
                                        ? "ui-chip-active"
                                        : isDone
                                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                        : "bg-zinc-950 border-zinc-800/80 text-zinc-500"
                                    }`}
                                  >
                                    {st.label}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          <OrderItemsList order={o} compact />

                          {o.progressNote && (
                            <p className="text-xs text-zinc-300 bg-zinc-950 border border-zinc-800/80 rounded-md px-3.5 py-2.5 leading-relaxed">
                              <span className="text-zinc-500 font-poppins-medium">
                                Update terbaru:{" "}
                              </span>
                              {o.progressNote}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-zinc-400">
                            <span>
                              {!o.loginMethod || o.loginMethod === "Koordinasi WA"
                                ? `Koordinasi akun aman via WhatsApp Admin · ${o.date}`
                                : `${o.loginMethod} / Jam aman: ${o.safePlayHours || "Bebas"}`}
                            </span>

                            {hasProofs && (
                              <button
                                type="button"
                                onClick={() => setProofModalOrder(o)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-700 hover:border-brand/45 hover:text-brand-light text-zinc-100 font-poppins-medium transition-colors"
                              >
                                <Images className="w-3.5 h-3.5" />
                                <span>
                                  Lihat Bukti ({o.proofImages?.length})
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Modal Bukti Screenshot Pengerjaan Joki */}
      <ProofGalleryModal
        order={proofModalOrder}
        onClose={() => setProofModalOrder(null)}
      />

      <ConfirmDialog
        open={confirmLogoutOpen}
        title="Keluar dari Akun?"
        description={`Sesi akun ${user?.email || ""} akan diakhiri di perangkat ini.`}
        confirmLabel="Ya, Logout"
        permanent={false}
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogoutOpen(false)}
      />

      <Footer />
    </div>
  );
};

export default ProfilePage;
