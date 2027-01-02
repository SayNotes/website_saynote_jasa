"use client";

import React, { useEffect, useRef, useState } from "react";
import { useAppSelector } from "@/store/ReduxProvider";

const GAME_CHARACTER_IMAGES: Record<string, string> = {
  "Wuthering Waves": "/images/wuwa-icon.jpg",
  "Genshin Impact": "/images/54795ec619ebda94c86d00184861c96f.webp",
  "Honkai Star Rail": "/images/e52da5a31de788599378924f0e639557.webp",
  "Arknights: Endfield": "/images/endfield-icon.jpg",
  Semua: "/images/wuwa-icon.jpg",
};

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const COLS = 128;
const ROWS = 68;
const CELL = 6;
const CANVAS_W = COLS * CELL;
const CANVAS_H = ROWS * CELL;

// Cache hasil dithering per URL gambar agar pindah game tidak hitung ulang 8.704+ piksel
const ditherCache = new Map<string, ImageData>();

interface GameBitmapBackgroundProps {
  game?: string;
}

const GameBitmapBackground: React.FC<GameBitmapBackgroundProps> = ({ game }) => {
  const selectedGame = useAppSelector((s) => s.filter.selectedGame);
  const effectiveGame = game || selectedGame;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);

  const imageSrc =
    GAME_CHARACTER_IMAGES[effectiveGame] ||
    GAME_CHARACTER_IMAGES["Genshin Impact"];

  useEffect(() => {
    let cancelled = false;

    const paintFromCache = (cached: ImageData) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = CANVAS_W;
      canvas.height = CANVAS_H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.putImageData(cached, 0, 0);
      setReady(true);
    };

    const cached = ditherCache.get(imageSrc);
    if (cached) {
      paintFromCache(cached);
      return;
    }

    // Jangan set ready=false saat pindah game agar siluet sebelumnya tidak berkedip hilang
    const runDither = () => {
      if (cancelled) return;
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.src = imageSrc;

      img.onload = () => {
        if (cancelled || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        canvas.width = CANVAS_W;
        canvas.height = CANVAS_H;

        const off = document.createElement("canvas");
        off.width = COLS;
        off.height = ROWS;
        const offCtx = off.getContext("2d", { willReadFrequently: true });
        if (!offCtx) return;

        const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        const gridAspect = COLS / ROWS;
        let drawW = COLS;
        let drawH = ROWS;
        let offsetX = 0;
        let offsetY = 0;

        if (imgAspect > gridAspect) {
          drawH = ROWS;
          drawW = ROWS * imgAspect;
          offsetX = (COLS - drawW) / 2;
        } else {
          drawW = COLS;
          drawH = COLS / imgAspect;
          offsetY = (ROWS - drawH) * 0.16;
        }

        offCtx.clearRect(0, 0, COLS, ROWS);
        offCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

        const { data } = offCtx.getImageData(0, 0, COLS, ROWS);

        // Tulis langsung ke ImageData buffer (1x putImageData vs ribuan fillRect)
        const out = ctx.createImageData(CANVAS_W, CANVAS_H);
        const buf = out.data;
        const dotSize = CELL - 2;

        for (let y = 0; y < ROWS; y++) {
          const bayerRow = BAYER_4X4[y & 3];
          const baseY = y * CELL;
          for (let x = 0; x < COLS; x++) {
            const i = (y * COLS + x) * 4;
            const a = data[i + 3] / 255;
            if (a < 0.15) continue;

            const rawLum =
              (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
            const lum = Math.max(0, Math.min(1, (rawLum - 0.14) * 1.25)) * a;
            const threshold = (bayerRow[x & 3] + 0.5) / 16;

            if (lum > threshold) {
              const alphaByte = Math.round((0.06 + lum * 0.11) * 255);
              const baseX = x * CELL;
              for (let dy = 0; dy < dotSize; dy++) {
                let rowOffset = ((baseY + dy) * CANVAS_W + baseX) * 4;
                for (let dx = 0; dx < dotSize; dx++) {
                  buf[rowOffset] = 244;
                  buf[rowOffset + 1] = 244;
                  buf[rowOffset + 2] = 245;
                  buf[rowOffset + 3] = alphaByte;
                  rowOffset += 4;
                }
              }
            }
          }
        }

        ditherCache.set(imageSrc, out);
        ctx.putImageData(out, 0, 0);
        setReady(true);
      };
    };

    // Dekorasi saja: di layar kecil siluet hampir tak terlihat, jadi dilewati
    if (window.matchMedia("(max-width: 639px)").matches) return;

    // Jalankan saat browser senggang agar tidak bersaing dengan render awal halaman
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    if (w.requestIdleCallback) {
      idleId = w.requestIdleCallback(runDither, { timeout: 2000 });
    } else {
      timeoutId = setTimeout(runDither, 400);
    }

    return () => {
      cancelled = true;
      if (idleId !== null) w.cancelIdleCallback?.(idleId);
      if (timeoutId !== null) clearTimeout(timeoutId);
    };
  }, [imageSrc]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden select-none"
    >
      {/* Subtle architectural grid bergaya shadcn/ui */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgb(var(--fg) / 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgb(var(--fg) / 0.05) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 80% 75% at 50% 10%, black 25%, transparent 90%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 75% at 50% 10%, black 25%, transparent 90%)",
        }}
      />

      {/* Spotlight putih/zinc sangat lembut di bagian atas hero */}
      <div
        className="absolute inset-x-0 top-0 h-full"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 0%, rgba(255,255,255,0.065) 0%, transparent 72%)",
        }}
      />

      {/* Siluet Karakter Pixelated Bitmap Monokrom Halus (hanya di hero) */}
      <div
        className={`absolute inset-0 flex items-start justify-center transition-opacity duration-500 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
        style={{
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.45) 60%, transparent 96%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.45) 60%, transparent 96%)",
        }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full object-cover invert opacity-50 dark:invert-0 dark:opacity-100"
          style={{ imageRendering: "pixelated" }}
        />
      </div>

      {/* Fade bersih ke warna halaman (ikut tema) di batas bawah hero */}
      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background:
            "linear-gradient(to bottom, rgb(var(--page) / 0) 0%, rgb(var(--page)) 100%)",
        }}
      />
    </div>
  );
};

export default React.memo(GameBitmapBackground);
