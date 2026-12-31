"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  CaretLeft,
  CaretRight,
  ChatCircleDots,
  MagnifyingGlassPlus,
  MessengerLogo,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react/dist/ssr";
import AppImage from "@/components/Elements/AppImage";
import ScrollX from "@/components/Elements/ScrollX";
import { testimonials } from "@/data/testimonials";
import { useAppSelector, useHydrated } from "@/store/ReduxProvider";

const Testimonials: React.FC = () => {
  const facebookUrl = useAppSelector((s) => s.catalog.config.facebookUrl)?.trim();
  const hydrated = useHydrated();
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [isNear, setIsNear] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const total = testimonials.length;
  const isOpen = openIdx !== null;
  const current = openIdx === null ? null : testimonials[openIdx];

  const move = (dir: 1 | -1) =>
    setOpenIdx((prev) => (prev === null ? prev : (prev + dir + total) % total));

  // Foto baru diunduh saat pengunjung mendekati bagian ini
  // (loading="lazy" bawaan browser mulai mengunduh dari jarak yang terlalu jauh)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setIsNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        io.disconnect();
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Saat foto diperbesar: kunci scroll halaman, dukung keyboard, lalu kembalikan fokus
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIdx(null);
      if (e.key === "ArrowRight") setOpenIdx((p) => (p === null ? p : (p + 1) % total));
      if (e.key === "ArrowLeft") setOpenIdx((p) => (p === null ? p : (p - 1 + total) % total));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen, total]);

  if (total === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-label="Testimoni pembeli"
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2 flex flex-col gap-3 sm:gap-3.5 min-w-0"
    >
      {/* Judul baris, sama seperti baris katalog (ProductLabel) */}
      <div className="w-full flex items-center gap-3 text-zinc-100">
        <span
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-brand text-ink border-2 border-ink flex items-center justify-center flex-shrink-0 -rotate-6 shadow-[0_3px_0_0_#1b7f9b]"
          aria-hidden="true"
        >
          <ChatCircleDots className="w-4 h-4 sm:w-[18px] sm:h-[18px]" weight="bold" />
        </span>
        <h2 className="flex items-baseline gap-2 min-w-0">
          <span className="text-base sm:text-lg font-poppins-semi tracking-tight truncate">
            Kata Pembeli
          </span>
          <span className="font-price text-xs text-zinc-500 flex-shrink-0">
            {String(total).padStart(2, "0")}
            <span className="sr-only"> testimoni</span>
          </span>
        </h2>
        <span
          className="hidden sm:block flex-1 min-w-6 border-t-2 border-dashed border-line"
          aria-hidden="true"
        />
        {hydrated && facebookUrl && (
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto sm:ml-0 h-8 pl-3 pr-2.5 rounded-lg border-2 border-line bg-card text-xs font-poppins-semi text-zinc-300 hover:text-fg hover:border-brand/60 whitespace-nowrap inline-flex items-center gap-1.5 flex-shrink-0 transition-colors group"
          >
            <span>Lihat di Facebook</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
              weight="bold"
            />
          </a>
        )}
      </div>

      <div className="-mx-4 sm:mx-0 min-w-0">
        {/* !touch-auto: geser atas-bawah di atas kartu tetap menggulir halaman di HP */}
        <ScrollX classname="!touch-auto gap-2.5 sm:gap-4 flex items-stretch w-full font-poppins-regular pt-2 pb-3 -my-1.5 px-4 sm:px-0 scroll-px-4 snap-x snap-mandatory sm:snap-none">
          {testimonials.map((t, idx) => {
            const ChannelIcon = t.channel === "WhatsApp" ? WhatsappLogo : MessengerLogo;
            return (
              <button
                key={t.id}
                type="button"
                onClick={(e) => {
                  triggerRef.current = e.currentTarget;
                  setOpenIdx(idx);
                }}
                aria-label={`Perbesar chat ${t.buyer}: ${t.quote}`}
                className="sticker-card sticker-card-hover flex-shrink-0 snap-start w-[78vw] max-w-[320px] sm:w-[320px] p-2 sm:p-3 flex flex-col gap-2.5 text-left"
              >
                <span className="relative block w-full aspect-square rounded-xl overflow-hidden bg-sunken">
                  {/* Sudah dikompres (30-40 KB), jadi tidak perlu lewat optimizer lagi */}
                  {isNear && (
                    <AppImage
                      src={t.thumb}
                      alt=""
                      fill
                      unoptimized
                      loading="lazy"
                      sizes="320px"
                      className="object-cover"
                    />
                  )}
                  <span className="absolute bottom-2 right-2 h-7 px-2 rounded-lg bg-[#06222c] text-[#7ddcf3] text-[11px] font-poppins-semi inline-flex items-center gap-1">
                    <MagnifyingGlassPlus className="w-3.5 h-3.5" />
                    Perbesar
                  </span>
                </span>

                <span className="px-1 sm:px-0 text-[15px] sm:text-base font-poppins-semi text-zinc-100 leading-snug">
                  “{t.quote}”
                </span>

                <span className="mt-auto px-1 sm:px-0 pt-2.5 border-t-2 border-dashed border-line flex items-center justify-between gap-2 text-xs text-zinc-400">
                  <span className="truncate">
                    <span className="font-poppins-semi text-zinc-200">{t.buyer}</span> · {t.service}
                  </span>
                  <span className="flex items-center gap-1.5 flex-shrink-0">
                    {t.repeatOrder && <span className="sticker-chip-gold">Order lagi</span>}
                    <ChannelIcon className="w-4 h-4" aria-label={t.channel} />
                  </span>
                </span>
              </button>
            );
          })}
        </ScrollX>
      </div>

      {current &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Bukti chat ${current.buyer}`}
            className="fixed inset-0 z-[120] bg-black/90 flex flex-col items-center justify-center gap-3 p-4"
            onClick={() => setOpenIdx(null)}
          >
            <div
              className="w-full max-w-[min(92vw,78vh)] flex items-center justify-between gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="min-w-0 truncate text-sm text-white/70">
                <span className="font-poppins-semi text-white">{current.buyer}</span> ·{" "}
                {current.service}
              </p>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpenIdx(null)}
                className="ui-btn-secondary !px-0 w-10 flex-shrink-0"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" weight="bold" />
              </button>
            </div>

            {/* Gambar kecil jadi latar sementara sampai versi penuh selesai diunduh */}
            <div
              className="relative w-full max-w-[min(92vw,78vh)] aspect-square rounded-2xl overflow-hidden border-2 border-line-strong bg-cover"
              style={{ backgroundImage: `url(${current.thumb})` }}
              onClick={(e) => e.stopPropagation()}
            >
              <AppImage
                key={current.id}
                src={current.full}
                alt={`Screenshot chat ${current.buyer}: ${current.quote}`}
                fill
                unoptimized
                loading="eager"
                sizes="92vw"
                className="object-contain"
              />
            </div>

            {total > 1 && (
              <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => move(-1)}
                  className="ui-btn-secondary !px-0 w-10"
                  aria-label="Testimoni sebelumnya"
                >
                  <CaretLeft className="w-4 h-4" weight="bold" />
                </button>
                <span className="font-price text-xs text-white/70">
                  {(openIdx ?? 0) + 1} / {total}
                </span>
                <button
                  type="button"
                  onClick={() => move(1)}
                  className="ui-btn-secondary !px-0 w-10"
                  aria-label="Testimoni berikutnya"
                >
                  <CaretRight className="w-4 h-4" weight="bold" />
                </button>
              </div>
            )}
          </div>,
          document.body
        )}
    </section>
  );
};

export default Testimonials;
