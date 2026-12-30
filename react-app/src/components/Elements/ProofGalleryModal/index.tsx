"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import AppImage from "@/components/Elements/AppImage";
import { parseOrderItems } from "@/components/Elements/OrderItemsView";
import { StoreOrder } from "@/store/ReduxProvider";
import {
  X,
  ArrowsOutSimple,
  MagnifyingGlassPlus,
  MagnifyingGlassMinus,
  CaretLeft,
  CaretRight,
  ArrowSquareOut,
} from "@phosphor-icons/react/dist/ssr";

interface ProofGalleryModalProps {
  order: StoreOrder | null;
  onClose: () => void;
}

const ProofGalleryModal: React.FC<ProofGalleryModalProps> = ({
  order,
  onClose,
}) => {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const images = order?.proofImages || [];

  useEffect(() => {
    setLightboxIdx(null);
    setZoomed(false);
  }, [order?.id]);

  useEffect(() => {
    if (!order) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxIdx !== null) {
          setLightboxIdx(null);
          setZoomed(false);
        } else {
          onClose();
        }
      } else if (lightboxIdx !== null && images.length > 1) {
        if (e.key === "ArrowRight") {
          setZoomed(false);
          setLightboxIdx((prev) =>
            prev === null ? 0 : (prev + 1) % images.length
          );
        } else if (e.key === "ArrowLeft") {
          setZoomed(false);
          setLightboxIdx((prev) =>
            prev === null ? 0 : (prev - 1 + images.length) % images.length
          );
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [order, lightboxIdx, images.length, onClose]);

  if (!order || typeof document === "undefined") return null;

  return createPortal(
    <>
      {/* Modal Daftar Bukti Screenshot */}
      <div
        className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-card border border-zinc-800 rounded-xl max-w-2xl w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5 gap-3">
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-poppins-semi text-white truncate">
                Bukti Pengerjaan — {order.id}
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5 truncate">
                {parseOrderItems(order).shortLabel} ({order.game})
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex-shrink-0"
              aria-label="Tutup bukti"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {order.progressNote && (
            <p className="text-sm text-zinc-300 bg-zinc-950 border border-zinc-800 rounded-md p-3.5 leading-relaxed">
              {order.progressNote}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxIdx(idx);
                }}
                className="group rounded-lg overflow-hidden border border-zinc-800 hover:border-zinc-500 bg-zinc-950 aspect-video relative text-left transition-colors"
              >
                <AppImage
                  src={img}
                  alt={`Bukti pengerjaan ${idx + 1}`}
                  fill
                  sizes="(max-width: 640px) 100vw, 320px"
                  className="object-contain"
                />
                <span className="absolute bottom-2 right-2 px-2 py-1 rounded bg-black/75 border border-zinc-700 text-[11px] text-zinc-200 inline-flex items-center gap-1 opacity-90 group-hover:opacity-100">
                  <ArrowsOutSimple className="w-3 h-3" />
                  <span>Perbesar</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Fullscreen + Zoom */}
      {lightboxIdx !== null && images[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[130] bg-black/95 flex flex-col items-center justify-center p-3 sm:p-6"
          onClick={() => {
            setLightboxIdx(null);
            setZoomed(false);
          }}
        >
          {/* Bar Atas Lightbox */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl flex items-center justify-between gap-3 pb-3 text-xs text-zinc-300"
          >
            <span className="font-poppins-medium tabular-nums">
              Bukti {lightboxIdx + 1} / {images.length} — {order.id}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((prev) => !prev)}
                className="h-8 px-3 rounded-md bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-100 inline-flex items-center gap-1.5"
              >
                {zoomed ? (
                  <>
                    <MagnifyingGlassMinus className="w-3.5 h-3.5" />
                    <span>1x</span>
                  </>
                ) : (
                  <>
                    <MagnifyingGlassPlus className="w-3.5 h-3.5" />
                    <span>Zoom 2x</span>
                  </>
                )}
              </button>
              {/^https?:\/\/|^\/(?!\/)/i.test(images[lightboxIdx]) && (
                <a
                  href={images[lightboxIdx]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 px-3 rounded-md bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-100 inline-flex items-center gap-1.5"
                >
                  <ArrowSquareOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Buka Asli</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setLightboxIdx(null);
                  setZoomed(false);
                }}
                className="h-8 w-8 rounded-md bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-200 flex items-center justify-center"
                aria-label="Tutup lightbox"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Area Gambar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative flex-1 w-full max-w-6xl flex items-center justify-center ${
              zoomed ? "overflow-auto" : "overflow-hidden"
            }`}
          >
            <img
              src={images[lightboxIdx]}
              alt={`Bukti pengerjaan ${lightboxIdx + 1}`}
              onClick={() => setZoomed((prev) => !prev)}
              className={
                zoomed
                  ? "max-w-none w-[165vw] sm:w-[140vw] h-auto rounded-lg cursor-zoom-out select-none"
                  : "max-h-[82vh] max-w-[92vw] w-auto h-auto object-contain rounded-lg cursor-zoom-in select-none"
              }
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    setLightboxIdx(
                      (lightboxIdx - 1 + images.length) % images.length
                    );
                  }}
                  className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/75 border border-zinc-700 hover:bg-zinc-900 text-white flex items-center justify-center"
                  aria-label="Gambar sebelumnya"
                >
                  <CaretLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    setLightboxIdx((lightboxIdx + 1) % images.length);
                  }}
                  className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/75 border border-zinc-700 hover:bg-zinc-900 text-white flex items-center justify-center"
                  aria-label="Gambar berikutnya"
                >
                  <CaretRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>,
    document.body
  );
};

export default ProofGalleryModal;
