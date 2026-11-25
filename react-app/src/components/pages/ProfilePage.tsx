"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import AppImage from "@/components/Elements/AppImage";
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
  X,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  updateUserProfile,
  logoutUser,
  pushToast,
  StoreOrder,
  OrderStatus,
} from "@/store/ReduxProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fetchUserPersonalOrders, updateOwnProfileDb } from "@/lib/supabase/api";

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
  const hydrated = useAppSelector((s) => s.ui.hydrated);

  const [username, setUsername] = useState("");
  const [savedUid, setSavedUid] = useState("");
  const [savedServer, setSavedServer] = useState("Asia");
  const [favoriteGame, setFavoriteGame] = useState("Honkai Star Rail");
  const [savedNotice, setSavedNotice] = useState(false);
  const [proofModalOrder, setProofModalOrder] = useState<StoreOrder | null>(
    null
  );

  useEffect(() => {
    if (authUser) {
      setUsername(authUser.username || "");
      setSavedUid(authUser.savedUid || "");
      setSavedServer(authUser.savedServer || "Asia");
      setFavoriteGame(authUser.favoriteGame || "Honkai Star Rail");
    }
  }, [authUser]);

  const user = hydrated ? authUser : null;
  const [personalOrders, setPersonalOrders] = useState<StoreOrder[]>([]);

  useEffect(() => {
    if (!user?.id) {
      setPersonalOrders([]);
      return;
    }
    let active = true;
    fetchUserPersonalOrders(user.id)
      .then((rows) => {
        if (active) setPersonalOrders(rows);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id]);

  // Suppress unused allOrders warning while keeping compatibility
  void allOrders;

  const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextPatch = {
      username: username.trim() || user?.username,
      savedUid: savedUid.trim(),
      savedServer,
      favoriteGame,
    };
    try {
      if (user?.id) {
        await updateOwnProfileDb(user.id, nextPatch);
      }
      dispatch(updateUserProfile(nextPatch));
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch {
      dispatch(pushToast({ message: "Gagal menyimpan profil", type: "error" }));
    }
  };

  const handleLogout = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    dispatch(logoutUser());
    navigate("/home");
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        {!user ? (
          <div className="bg-[#121215] border border-zinc-800/90 rounded-xl p-10 max-w-md mx-auto text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-200">
              <UserCircle className="w-7 h-7" />
            </div>
            <h2 className="text-lg sm:text-xl font-poppins-semi text-white">
              Masuk ke Akun Kamu
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Login untuk menyimpan UID & Server favorit serta memantau progres joki dan bukti screenshot hasil pengerjaanmu secara real-time.
            </p>
            <div className="flex gap-3 pt-2">
              <Link href="/login" className="ui-btn-primary flex-1">
                Login
              </Link>
              <Link href="/register" className="ui-btn-secondary flex-1">
                Daftar
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Title>Profil Akun & Tracking Progres Joki</Title>
                <p className="text-sm text-zinc-400 mt-1">
                  Kelola UID favorit & pantau progres pengerjaan joki lengkap dengan bukti screenshot.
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
                  onClick={handleLogout}
                  className="h-10 px-3.5 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white text-sm font-poppins-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Kartu Info & Form UID Favorit */}
              <div className="lg:col-span-1 bg-[#121215] border border-zinc-800/90 rounded-xl p-5 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-zinc-800">
                  <div className="w-11 h-11 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 flex items-center justify-center flex-shrink-0">
                    <UserCircle className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-poppins-semi text-white truncate">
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
                      Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                      Game Favorit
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

                  <div>
                    <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                      UID Tersimpan (Auto-fill Checkout)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: 801234912"
                      value={savedUid}
                      onChange={(e) => setSavedUid(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                      Server Region Default
                    </label>
                    <select
                      value={savedServer}
                      onChange={(e) => setSavedServer(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500"
                    >
                      <option value="Asia">Asia</option>
                      <option value="SEA">SEA (Wuthering Waves)</option>
                      <option value="Global">Global (Arknights: Endfield)</option>
                      <option value="America">America</option>
                      <option value="Europe">Europe</option>
                      <option value="TW, HK, MO">TW, HK, MO</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="ui-btn-primary w-full h-10 text-sm gap-2 mt-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Data Profil</span>
                  </button>

                  {savedNotice && (
                    <p className="text-xs text-emerald-400 text-center font-poppins-medium">
                      Profil & UID tersimpan! Otomatis terisi di Checkout.
                    </p>
                  )}
                </form>
              </div>

              {/* Tracking Progres Order Joki Pribadi */}
              <div className="lg:col-span-2 bg-[#121215] border border-zinc-800/90 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
                  <h3 className="text-base font-poppins-semi text-white flex items-center gap-2">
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
                      Belum ada order joki tercatat atas akun atau UID kamu.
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

                      return (
                        <div key={o.id} className="p-5 space-y-3.5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-poppins-semi text-orange-400 tabular-nums">
                                  {o.id}
                                </span>
                                <span className="text-xs text-zinc-500">
                                  {o.game} / UID {o.uid} ({o.server})
                                </span>
                              </div>
                              <h4 className="text-base font-poppins-semi text-white">
                                {o.item}
                              </h4>
                              <p className="text-xs text-zinc-400">
                                {o.workerName
                                  ? `Penjoki: ${o.workerName}`
                                  : "Penjoki belum ditugaskan"}
                                {o.deadline ? ` / ${o.deadline}` : ""}
                              </p>
                            </div>

                            <div className="flex flex-col items-end gap-1.5">
                              {renderStatusBadge(o.status)}
                              <span className="text-sm font-poppins-semi text-white tabular-nums">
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
                                        ? "bg-zinc-100 border-zinc-100 text-zinc-950 font-poppins-semi"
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
                              {o.loginMethod
                                ? `${o.loginMethod} / Jam aman: ${o.safePlayHours || "Bebas"}`
                                : o.date}
                            </span>

                            {hasProofs && (
                              <button
                                type="button"
                                onClick={() => setProofModalOrder(o)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 text-zinc-100 font-poppins-medium transition-colors"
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
      {proofModalOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setProofModalOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121215] border border-zinc-800 rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5">
              <div>
                <h3 className="text-base sm:text-lg font-poppins-semi text-white">
                  Bukti Progres — {proofModalOrder.id}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {proofModalOrder.item} ({proofModalOrder.game})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProofModalOrder(null)}
                className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                aria-label="Tutup bukti"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {proofModalOrder.progressNote && (
              <p className="text-sm text-zinc-300 bg-zinc-950 border border-zinc-800 rounded-md p-3.5">
                {proofModalOrder.progressNote}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(proofModalOrder.proofImages || []).map((img, idx) => (
                <div
                  key={idx}
                  className="rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950 aspect-video relative"
                >
                  <AppImage
                    src={img}
                    alt={`Bukti progres ${idx + 1}`}
                    fill
                    sizes="(max-width: 640px) 100vw, 320px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ProfilePage;
