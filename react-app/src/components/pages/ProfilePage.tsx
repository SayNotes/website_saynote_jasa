"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import {
  UserCircle,
  FloppyDisk as Save,
  SignOut as LogOut,
  CheckCircle as CheckCircle2,
  Clock,
  XCircle,
  SquaresFour as LayoutDashboard,
  GameController as Gamepad2,
  Receipt as ReceiptText,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  updateUserProfile,
  logoutUser,
  StoreOrder,
} from "@/store/ReduxProvider";

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { navigate } = useInstantNav();
  const authUser = useAppSelector((s) => s.auth.user);
  const allOrders = useAppSelector((s) => s.catalog.orders);
  const [mounted, setMounted] = useState(false);

  const [username, setUsername] = useState("");
  const [savedUid, setSavedUid] = useState("");
  const [savedServer, setSavedServer] = useState("Asia");
  const [favoriteGame, setFavoriteGame] = useState("Honkai Star Rail");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (authUser) {
      setUsername(authUser.username || "");
      setSavedUid(authUser.savedUid || "");
      setSavedServer(authUser.savedServer || "Asia");
      setFavoriteGame(authUser.favoriteGame || "Honkai Star Rail");
    }
  }, [authUser]);

  const user = mounted ? authUser : null;

  const personalOrders: StoreOrder[] = user
    ? allOrders.filter(
        (o) =>
          (o.userEmail &&
            o.userEmail.toLowerCase() === user.email.toLowerCase()) ||
          o.customer.toLowerCase() === user.username.toLowerCase() ||
          (user.savedUid && o.uid === user.savedUid)
      )
    : [];

  const handleSaveProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    dispatch(
      updateUserProfile({
        username: username.trim() || user?.username,
        savedUid: savedUid.trim(),
        savedServer,
        favoriteGame,
      })
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleLogout = () => {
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
              Login untuk menyimpan UID & Server favorit agar checkout lebih cepat serta memantau riwayat pesanan pribadimu.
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
                <Title>Profil Akun & Riwayat Pribadi</Title>
                <p className="text-sm text-zinc-400 mt-1">
                  Kelola UID favorit agar otomatis terisi saat checkout.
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
                    <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">Username</label>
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

              {/* Riwayat Pesanan Pribadi */}
              <div className="lg:col-span-2 bg-[#121215] border border-zinc-800/90 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
                  <h3 className="text-base font-poppins-semi text-white flex items-center gap-2">
                    <ReceiptText className="w-4 h-4 text-zinc-400" />
                    <span>Riwayat Pesanan Saya ({personalOrders.length})</span>
                  </h3>
                  <Link
                    href="/riwayat"
                    className="text-sm text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"
                  >
                    Lihat Live Pembelian →
                  </Link>
                </div>

                {personalOrders.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <div className="w-10 h-10 mx-auto rounded-md bg-zinc-900 border border-zinc-800 text-zinc-500 flex items-center justify-center">
                      <Gamepad2 className="w-5 h-5" />
                    </div>
                    <p className="text-sm text-zinc-400">
                      Belum ada transaksi tercatat atas akun atau UID kamu.
                    </p>
                    <Link href="/home" className="ui-btn-primary h-10 px-5 text-sm inline-flex">
                      Mulai Top-Up
                    </Link>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-zinc-200">
                      <thead className="bg-zinc-900/70 text-xs uppercase tracking-wider text-zinc-400 border-b border-zinc-800">
                        <tr>
                          <th className="py-3.5 px-4">Invoice</th>
                          <th className="py-3.5 px-4">Game & Item</th>
                          <th className="py-3.5 px-4">UID</th>
                          <th className="py-3.5 px-4">Total</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4">Waktu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800">
                        {personalOrders.map((o) => (
                          <tr key={o.id} className="hover:bg-zinc-900/40">
                            <td className="py-3.5 px-4 font-poppins-semi text-orange-400 tabular-nums">
                              {o.id}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-zinc-100 font-poppins-medium">{o.item}</p>
                              <p className="text-xs text-zinc-400">
                                {o.game}
                                {o.couponCode ? ` — Kupon ${o.couponCode}` : ""}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-zinc-300 tabular-nums">
                              {o.uid} ({o.server})
                            </td>
                            <td className="py-3.5 px-4 font-poppins-semi text-white tabular-nums">
                              {formatIDR(o.amount)}
                            </td>
                            <td className="py-3.5 px-4">
                              {o.status === "Completed" ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-xs">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Sukses
                                </span>
                              ) : o.status === "Cancelled" ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-rose-500/10 border-rose-500/30 text-rose-400 text-xs">
                                  <XCircle className="w-3.5 h-3.5" />
                                  Batal
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-amber-500/10 border-amber-500/30 text-amber-400 text-xs">
                                  <Clock className="w-3.5 h-3.5" />
                                  Proses
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-zinc-400 text-xs">
                              {o.date}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ProfilePage;
