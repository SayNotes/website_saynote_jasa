"use client";

import React from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import { Star, ArrowLeft, ExternalLink } from "lucide-react";
import { InstantLink as Link } from "@/context/InstantNav";

const allTestimonials = [
  {
    id: 1,
    name: "Sultan A.",
    game: "Honkai Star Rail",
    item: "6480 + 1600 Oneiric Shard",
    rating: 5,
    comment: "Oneiric Shard langsung masuk dalam 30 detik, aman dan terpercaya!",
    picture: "/images/e52da5a31de788599378924f0e639557.webp",
    time: "2 menit lalu",
  },
  {
    id: 2,
    name: "Endmin_01",
    game: "Arknights: Endfield",
    item: "Talos-II Pioneer Pass",
    rating: 5,
    comment: "Originium Prime aman & proses admin via WA super cepat.",
    picture: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
    time: "15 menit lalu",
  },
  {
    id: 3,
    name: "Lumine_ID",
    game: "Genshin Impact",
    item: "Blessing of the Welkin Moon",
    rating: 5,
    comment: "Welkin Moon termurah dan terpercaya, langganan terus di sini.",
    picture: "/images/54795ec619ebda94c86d00184861c96f.webp",
    time: "1 jam lalu",
  },
  {
    id: 4,
    name: "Perlica_T2",
    game: "Arknights: Endfield",
    item: "3280 Originium Prime Bundle",
    rating: 5,
    comment: "Top-up Endfield pertama kali di sini, langsung masuk tanpa kendala.",
    picture: "/images/image.png",
    time: "3 jam lalu",
  },
];

const TestimoniPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Title>Galeri Picture & Testimoni</Title>
          <div className="flex items-center gap-2">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="ui-btn-primary h-9 px-3 text-xs gap-1.5"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
              <span>Facebook</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <Link href="/home" className="ui-btn-secondary h-9 px-3 text-xs gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
          {allTestimonials.map((t) => (
            <div
              key={t.id}
              className="bg-[#121215] border border-zinc-800 rounded-md p-4 flex flex-col sm:flex-row gap-4"
            >
              <div className="w-full sm:w-32 h-32 rounded-sm overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0">
                <img
                  src={t.picture}
                  alt={`Bukti ${t.item}`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-poppins-semi text-white">
                      {t.name}
                    </h3>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-blue-400">
                    {t.game} • {t.item}
                  </p>
                  <p className="text-xs text-zinc-300 leading-relaxed mt-2">
                    &ldquo;{t.comment}&rdquo;
                  </p>
                </div>
                <p className="text-[11px] text-zinc-500">{t.time}</p>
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
