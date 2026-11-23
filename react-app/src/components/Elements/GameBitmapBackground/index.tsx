"use client";

import React, { useEffect, useRef, useState } from "react";
import { useAppSelector } from "@/store/ReduxProvider";

const GAME_CHARACTER_IMAGES: Record<string, string> = {
  "Genshin Impact": "/images/54795ec619ebda94c86d00184861c96f.webp",
  "Honkai Star Rail": "/images/e52da5a31de788599378924f0e639557.webp",
  "Arknights: Endfield":
    "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
  Semua: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
};

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const GameBitmapBackground: React.FC = () => {
  const selectedGame = useAppSelector((s) => s.filter.selectedGame);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);

  const imageSrc =
    GAME_CHARACTER_IMAGES[selectedGame] ||
    GAME_CHARACTER_IMAGES["Genshin Impact"];

  useEffect(() => {
    let cancelled = false;
    setReady(false);

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;

    img.onload = () => {
      if (cancelled || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const cols = 156;
      const rows = 84;
      const cell = 6;

      canvas.width = cols * cell;
      canvas.height = rows * cell;

      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const offCtx = off.getContext("2d");
      if (!offCtx) return;

      const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const gridAspect = cols / rows;
      let drawW = cols;
      let drawH = rows;
      let offsetX = 0;
      let offsetY = 0;

      if (imgAspect > gridAspect) {
        drawH = rows;
        drawW = rows * imgAspect;
        offsetX = (cols - drawW) / 2;
      } else {
        drawW = cols;
        drawH = cols / imgAspect;
        offsetY = (rows - drawH) * 0.16;
      }

      offCtx.clearRect(0, 0, cols, rows);
      offCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

      const { data } = offCtx.getImageData(0, 0, cols, rows);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Monokrom zinc/putih halus bergaya shadcn/ui (minimalis, tidak norak)
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const a = data[i + 3] / 255;
          if (a < 0.15) continue;

          const rawLum =
            (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          const lum = Math.max(0, Math.min(1, (rawLum - 0.14) * 1.25)) * a;
          const threshold = (BAYER_4X4[y % 4][x % 4] + 0.5) / 16;

          if (lum > threshold) {
            const pixelAlpha = 0.06 + lum * 0.11;
            ctx.fillStyle = `rgba(244, 244, 245, ${pixelAlpha.toFixed(3)})`;
            ctx.fillRect(x * cell, y * cell, cell - 2, cell - 2);
          }
        }
      }

      setReady(true);
    };

    return () => {
      cancelled = true;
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
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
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
          className="w-full h-full object-cover"
          style={{ imageRendering: "pixelated" }}
        />
      </div>

      {/* Fade bersih ke #09090b di batas bawah hero */}
      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background:
            "linear-gradient(to bottom, rgba(9,9,11,0) 0%, #09090b 100%)",
        }}
      />
    </div>
  );
};

export default GameBitmapBackground;
