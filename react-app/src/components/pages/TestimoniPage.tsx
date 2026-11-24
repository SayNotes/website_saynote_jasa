"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import AppImage from "@/components/Elements/AppImage";
import {
  Star,
  ArrowLeft,
  ArrowSquareOut as ExternalLink,
  Plus,
  UploadSimple as Upload,
  X,
  CheckCircle as CheckCircle2,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  addTestimonial,
  defaultTestimonials,
} from "@/store/ReduxProvider";

const gameDefaultImages: Record<string, string> = {
  "Wuthering Waves": "/images/wuwa-icon.jpg",
  "Honkai Star Rail": "/images/e52da5a31de788599378924f0e639557.webp",
  "Genshin Impact": "/images/54795ec619ebda94c86d00184861c96f.webp",
  "Arknights: Endfield": "/images/endfield-icon.jpg",
};

const TestimoniPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const reduxTestimonials = useAppSelector((s) => s.catalog.testimonials);
  const authUser = useAppSelector((s) => s.auth.user);
  const [mounted, setMounted] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [form, setForm] = useState({
    name: "",
    game: "Honkai Star Rail",
    item: "",
    rating: 5,
    comment: "",
    picture: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (authUser?.username && !form.name) {
      setForm((prev) => ({ ...prev, name: authUser.username }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUser?.username]);

  const testimonials = (mounted ? reduxTestimonials : defaultTestimonials).filter(
    (t) => t.status === "Approved"
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, picture: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name.trim() || !form.item.trim() || !form.comment.trim()) return;

    dispatch(
      addTestimonial({
        id: Date.now(),
        name: form.name.trim(),
        game: form.game,
        item: form.item.trim(),
        rating: form.rating,
        comment: form.comment.trim(),
        picture:
          form.picture || gameDefaultImages[form.game] || "/images/image.png",
        time: "Baru saja",
        status: "Pending",
      })
    );

    setForm({
      name: authUser?.username || "",
      game: "Honkai Star Rail",
      item: "",
      rating: 5,
      comment: "",
      picture: "",
    });
    setShowForm(false);
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 6000);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Title>Galeri Bukti & Testimoni Joki</Title>
            <p className="text-sm text-zinc-400 mt-1">
              Ulasan dan bukti hasil pengerjaan asli dari pelanggan SAYNOTE JOKI.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className="ui-btn-primary h-10 px-4 text-sm gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Tulis Testimoni</span>
            </button>
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="ui-btn-secondary h-10 px-3.5 text-sm gap-1.5"
            >
              <svg
                className="w-4 h-4 fill-current text-zinc-200"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
              <span>Facebook</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link
              href="/home"
              className="ui-btn-secondary h-10 px-3.5 text-sm gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </Link>
          </div>
        </div>

        {submittedNotice && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3.5 flex items-center gap-2.5 text-sm text-emerald-300">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>
              Terima kasih! Testimoni kamu berhasil dikirim dan sedang menunggu persetujuan admin agar tampil di halaman ini.
            </span>
          </div>
        )}

        {/* Form Kirim Testimoni Pembeli */}
        {showForm && (
          <div className="bg-[#121215] border border-zinc-800/90 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5">
              <h3 className="text-base font-poppins-semi text-white">
                Kirim Testimoni & Bukti Hasil Joki
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                aria-label="Tutup form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm"
            >
              <div>
                <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                  Nama / Nickname
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Trailblazer_ID"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">Pilih Game</label>
                <select
                  value={form.game}
                  onChange={(e) => setForm({ ...form, game: e.target.value })}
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
                  Layanan Joki yang Dipesan
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Rawat Akun Bulanan / Abyss 36★"
                  value={form.item}
                  onChange={(e) => setForm({ ...form, item: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                  Rating Pelayanan
                </label>
                <div className="flex items-center gap-1.5 h-10">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm({ ...form, rating: star })}
                      className="p-1 rounded hover:bg-zinc-900"
                      aria-label={`Beri ${star} bintang`}
                    >
                      <Star
                        weight={star <= form.rating ? "fill" : "regular"}
                        className={`w-5 h-5 ${
                          star <= form.rating
                            ? "text-amber-400"
                            : "text-zinc-700"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-zinc-400 ml-1 text-sm tabular-nums">
                    ({form.rating}/5)
                  </span>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
                  Ulasan / Komentar
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Ceritakan pengalaman order joki kamu di sini..."
                  value={form.comment}
                  onChange={(e) =>
                    setForm({ ...form, comment: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <label className="ui-btn-secondary h-10 px-3.5 text-sm gap-2 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Upload Screenshot Bukti (Opsional)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  {form.picture && (
                    <div className="flex items-center gap-2">
                      <AppImage
                        src={form.picture}
                        alt="Preview bukti"
                        width={40}
                        height={40}
                        sizes="40px"
                        className="w-10 h-10 rounded object-cover border border-zinc-700"
                      />
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, picture: "" })}
                        className="text-rose-400 hover:text-rose-300 text-xs"
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </div>

                <button type="submit" className="ui-btn-primary h-10 px-5 text-sm">
                  Kirim Testimoni
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="bg-[#121215] border border-zinc-800/90 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
            >
              <div className="w-full sm:w-32 h-32 rounded-md overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0 relative">
                <AppImage
                  src={t.picture}
                  alt={`Bukti ${t.item}`}
                  fill
                  sizes="(max-width: 640px) 100vw, 128px"
                  className="object-cover"
                />
              </div>

              <div className="flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-poppins-semi text-white">
                      {t.name}
                    </h3>
                    <span className="text-xs text-zinc-400">{t.time}</span>
                  </div>
                  <p className="text-xs text-orange-400 font-poppins-medium mt-0.5">
                    {t.game} / {t.item}
                  </p>
                  <div className="flex items-center gap-0.5 my-2 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        weight={i < t.rating ? "fill" : "regular"}
                        className={`w-4 h-4 ${
                          i < t.rating
                            ? "text-amber-400"
                            : "text-zinc-700"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    &ldquo;{t.comment}&rdquo;
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TestimoniPage;
