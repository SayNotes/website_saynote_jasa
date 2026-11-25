"use client";

import React, { useState } from "react";
import { Ticket, X, Check, LockSimple } from "@phosphor-icons/react/dist/ssr";
import {
  CouponData,
  defaultCoupons,
  useAppDispatch,
  useAppSelector,
  pushToast,
} from "@/store/ReduxProvider";
import { signInWithGoogleOAuth } from "@/lib/supabase/client";
import { validateCouponCodeDb } from "@/lib/supabase/api";
import { InstantLink as Link } from "@/context/InstantNav";

export type { CouponData };
export const AVAILABLE_COUPONS = defaultCoupons;

export function calculateCouponDiscount(
  coupon: CouponData | null,
  subTotal: number
): number {
  if (!coupon || subTotal < coupon.minSubtotal) return 0;
  if (coupon.type === "fixed") {
    return Math.min(coupon.value, subTotal);
  }
  const pct = Math.floor((subTotal * coupon.value) / 100);
  return coupon.maxDiscount ? Math.min(pct, coupon.maxDiscount, subTotal) : pct;
}

interface CouponTicketSectionProps {
  subTotal: number;
  appliedCoupon: CouponData | null;
  onApplyCoupon: (coupon: CouponData | null) => void;
}

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(num);

// Geometri tiket MEMANJANG horizontal (viewBox 460 x 188, rasio ~2.45:1)
const SCALLOP_Y_CENTERS = [46, 78, 110, 142];

const buildOuterTicketPath = () => {
  const rightScallops = SCALLOP_Y_CENTERS.map(
    (cy) => `L 460 ${cy - 9} A 9 9 0 0 0 460 ${cy + 9}`
  ).join(" ");

  const leftScallops = [...SCALLOP_Y_CENTERS]
    .reverse()
    .map((cy) => `L 0 ${cy + 9} A 9 9 0 0 0 0 ${cy - 9}`)
    .join(" ");

  return [
    "M 0 22",
    "A 22 22 0 0 0 22 0",
    "L 438 0",
    "A 22 22 0 0 0 460 22",
    rightScallops,
    "L 460 166",
    "A 22 22 0 0 0 438 188",
    "L 22 188",
    "A 22 22 0 0 0 0 166",
    leftScallops,
    "Z",
  ].join(" ");
};

const buildInnerBorderPath = () => {
  const rightScallops = SCALLOP_Y_CENTERS.map(
    (cy) =>
      `L 454 ${(cy - 13.75).toFixed(2)} A 15 15 0 0 0 454 ${(cy + 13.75).toFixed(2)}`
  ).join(" ");

  const leftScallops = [...SCALLOP_Y_CENTERS]
    .reverse()
    .map(
      (cy) =>
        `L 6 ${(cy + 13.75).toFixed(2)} A 15 15 0 0 0 6 ${(cy - 13.75).toFixed(2)}`
    )
    .join(" ");

  return [
    "M 6 27.35",
    "A 28 28 0 0 0 27.35 6",
    "L 432.65 6",
    "A 28 28 0 0 0 454 27.35",
    rightScallops,
    "L 454 160.65",
    "A 28 28 0 0 0 432.65 182",
    "L 27.35 182",
    "A 28 28 0 0 0 6 160.65",
    leftScallops,
    "Z",
  ].join(" ");
};

const OUTER_TICKET_PATH = buildOuterTicketPath();
const INNER_BORDER_PATH = buildInnerBorderPath();

// Mask CSS SVG agar seluruh lapisan foto foil + blend-mode CSS terpotong presisi ke siluet tiket
const TICKET_MASK_URI = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 460 188' preserveAspectRatio='none'><path fill='white' d='${OUTER_TICKET_PATH}'/></svg>`
)}")`;

// Pola barcode vertikal (y, height) di kanan garis sobekan
const BARCODE_BARS: Array<[number, number]> = [
  [20, 3], [25.5, 1.5], [29, 4.5], [36, 2], [40.5, 1.5], [44, 3.5], [50, 2],
  [54.5, 5], [62, 1.5], [66, 2.5], [71, 1.5], [75, 4], [81.5, 2], [86, 3],
  [91.5, 1.5], [95.5, 4.5], [102.5, 2], [107, 2], [111.5, 5], [119, 1.5],
  [123, 3], [128.5, 2], [133, 4], [139.5, 1.5], [143.5, 2.5], [148.5, 4],
  [155, 1.5], [159, 3.5], [164.5, 2.5],
];

const CouponTicketSection: React.FC<CouponTicketSectionProps> = ({
  subTotal,
  appliedCoupon,
  onApplyCoupon,
}) => {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);
  const [codeInput, setCodeInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [connectingGoogle, setConnectingGoogle] = useState(false);
  const [validatingCode, setValidatingCode] = useState(false);
  const [pointer, setPointer] = useState({ x: 50, y: 50, active: false });

  const handleConnectGoogle = async () => {
    setConnectingGoogle(true);
    setCouponError("");
    try {
      await signInWithGoogleOAuth("/cart");
    } catch (err) {
      setCouponError(
        err instanceof Error
          ? err.message
          : "Gagal menghubungkan akun Google."
      );
      setConnectingGoogle(false);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const y = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)
    );
    setPointer({ x, y, active: true });
  };

  const handleMouseLeave = () => {
    setPointer({ x: 50, y: 50, active: false });
  };

  const handleApplyByCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (validatingCode) return;
    if (!authUser) {
      setCouponError(
        "Silakan masuk ke akun Anda terlebih dahulu untuk memakai kupon diskon."
      );
      return;
    }
    const normalized = codeInput.trim().toUpperCase();
    if (!normalized) {
      setCouponError("Masukkan kode kupon terlebih dahulu.");
      return;
    }

    setValidatingCode(true);
    setCouponError("");
    try {
      const verifiedCoupon = await validateCouponCodeDb(normalized, subTotal);
      onApplyCoupon(verifiedCoupon);
      setCodeInput("");
      dispatch(
        pushToast({
          message: `Kupon ${verifiedCoupon.code} berhasil diterapkan`,
          type: "success",
        })
      );
    } catch (err) {
      setCouponError(
        err instanceof Error ? err.message : "Kode kupon tidak valid."
      );
    } finally {
      setValidatingCode(false);
    }
  };

  const appliedDiscount = calculateCouponDiscount(appliedCoupon, subTotal);

  const tiltX = pointer.active ? ((50 - pointer.y) / 50) * 5.5 : 0;
  const tiltY = pointer.active ? ((pointer.x - 50) / 50) * 6.5 : 0;
  const bgPosX = 50 + (pointer.x - 50) * 0.22;
  const bgPosY = 50 + (pointer.y - 50) * 0.22;

  return (
    <div className="space-y-3 pt-4 border-t border-zinc-800/80 text-left">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-sm font-poppins-semi text-zinc-100">
          <Ticket className="w-4 h-4 text-zinc-400" />
          <span>Kupon Diskon</span>
        </span>
        {appliedCoupon ? (
          <span className="inline-flex items-center gap-1 text-xs font-poppins-semi text-emerald-400">
            <Check className="w-3.5 h-3.5" />
            Terpasang
          </span>
        ) : !authUser ? (
          <span className="inline-flex items-center gap-1 text-xs font-poppins-medium text-zinc-400">
            <LockSimple className="w-3.5 h-3.5 text-zinc-400" />
            Khusus Akun Google
          </span>
        ) : (
          <span className="text-xs text-zinc-400 font-poppins-medium">
            Masukkan kode tiket
          </span>
        )}
      </div>

      {/* Wrapper Perspektif 3D + Drop Shadow Mengikuti Siluet Bergerigi */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative w-full aspect-[460/188] [perspective:900px] drop-shadow-[0_14px_24px_rgba(0,0,0,0.75)]"
      >
        <div
          className="relative w-full h-full transition-transform duration-200 ease-out overflow-hidden"
          style={{
            transform: `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`,
            maskImage: TICKET_MASK_URI,
            WebkitMaskImage: TICKET_MASK_URI,
            maskSize: "100% 100%",
            WebkitMaskSize: "100% 100%",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
          }}
        >
          {/* Layer 1: Tekstur Foto Makro Foil Chrome Holografik Realistis */}
          <div
            className="absolute inset-0 pointer-events-none transition-[background-position] duration-150 ease-out"
            style={{
              backgroundImage: "url('/images/holo-foil.jpg')",
              backgroundSize: "120% 120%",
              backgroundPosition: `${bgPosX.toFixed(1)}% ${bgPosY.toFixed(1)}%`,
              filter: appliedCoupon
                ? "contrast(1.12) saturate(1.18) brightness(1.04)"
                : "contrast(1.08) saturate(1.1) brightness(0.96)",
            }}
          />

          {/* Layer 2: Difraksi Pelangi Color-Dodge Mengikuti Gerakan Kursor */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-200"
            style={{
              mixBlendMode: "color-dodge",
              opacity: pointer.active ? 0.65 : 0.28,
              backgroundImage: `linear-gradient(${(115 + (pointer.x - 50) * 0.6).toFixed(0)}deg, transparent 15%, rgba(0, 180, 255, 0.45) 32%, rgba(255, 225, 65, 0.55) 48%, rgba(255, 65, 165, 0.45) 62%, rgba(80, 255, 180, 0.4) 76%, transparent 90%)`,
              backgroundSize: "200% 200%",
              backgroundPosition: `${(100 - pointer.x).toFixed(1)}% ${(100 - pointer.y).toFixed(1)}%`,
            }}
          />

          {/* Layer 3: Refleksi Lampu Studio Spekular (Overlay Glare) */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-200"
            style={{
              mixBlendMode: "overlay",
              opacity: pointer.active ? 0.75 : 0.35,
              backgroundImage: `radial-gradient(circle at ${pointer.x.toFixed(1)}% ${pointer.y.toFixed(1)}%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.25) 28%, rgba(0,0,0,0.35) 75%)`,
            }}
          />

          {/* Layer 4: Scrim Sangat Halus Hanya untuk Keterbacaan di Area Teks Kanan */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.22) 45%, rgba(0,0,0,0.34) 100%)",
            }}
          />

          {/* Layer 5: Garis Tepi Putih Konsentris, Perforasi, Barcode & Teks Teknis */}
          <svg
            viewBox="0 0 460 188"
            className="absolute inset-0 w-full h-full pointer-events-none select-none drop-shadow-[0_1px_2.5px_rgba(0,0,0,0.85)]"
            aria-hidden="true"
          >
            <path
              d={INNER_BORDER_PATH}
              fill="none"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="2"
            />

            <line
              x1="108"
              y1="7"
              x2="108"
              y2="181"
              stroke="rgba(255,255,255,0.92)"
              strokeWidth="1.8"
              strokeDasharray="6 4.5"
            />

            <g fill="rgba(255,255,255,0.96)">
              {BARCODE_BARS.map(([y, h], i) => (
                <rect key={i} x={117} y={y} width={19} height={h} />
              ))}
            </g>

            {/* Garis Sekat Teknis Atas & Bawah */}
            <line
              x1="146"
              y1="25"
              x2="434"
              y2="25"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="1"
            />
            <line
              x1="146"
              y1="164"
              x2="434"
              y2="164"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="1"
            />

            <text
              x="148"
              y="19"
              fill="rgba(255,255,255,0.92)"
              fontSize="6.4"
              fontWeight="700"
              letterSpacing="1.2"
            >
              SAYNOTE STUDIO © 2026
            </text>
            <text
              x="432"
              y="19"
              fill="rgba(255,255,255,0.92)"
              fontSize="6.4"
              fontWeight="700"
              letterSpacing="1.1"
              textAnchor="end"
            >
              {appliedCoupon
                ? "STATUS: VERIFIED"
                : authUser
                  ? "REF: HOLO-001"
                  : "AUTH: GOOGLE"}
            </text>
            <text
              x="290"
              y="175"
              fill="rgba(255,255,255,0.88)"
              fontSize="6"
              fontWeight="600"
              letterSpacing="1.5"
              textAnchor="middle"
            >
              AUTHENTIC HOLOGRAPHIC VOUCHER PASS
            </text>
          </svg>

          {/* Layer 6: Konten Interaktif */}
          <div className="relative z-10 w-full h-full">
            {/* Stub Kiri (x: 4.5% .. 22.8%) */}
            <div className="absolute left-[4.5%] w-[18.3%] inset-y-[7%] flex flex-col items-center justify-between py-2.5 text-center drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
              <svg
                viewBox="0 0 36 36"
                className="w-7 h-7 text-white flex-shrink-0"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M18 4C10.5 4 5 9.5 5 16.5C5 21 7.2 24.4 9.5 26.2C11.4 27.7 12.2 30.8 14.8 30.6C16.8 30.5 17.5 28.5 19.6 28.7C21.8 28.9 22.8 31.2 25.1 29.8C27.5 28.3 27.4 25.4 29 23.3C30.4 21.4 31 19.2 31 16.5C31 9.5 25.5 4 18 4Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <ellipse cx="14.2" cy="14" rx="1.4" ry="3.2" fill="currentColor" />
                <ellipse cx="21.8" cy="14" rx="1.4" ry="3.2" fill="currentColor" />
                <path
                  d="M11.5 19.8C13.2 23.4 22.8 23.4 24.5 19.8"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>

              <div className="leading-none">
                <p className="text-[6.5px] font-poppins-semi tracking-[0.16em] text-white/90 uppercase">
                  {appliedCoupon ? "ACTIVE" : "HOLO"}
                </p>
                <p className="text-[10px] font-poppins-semi tracking-[0.08em] text-white uppercase mt-0.5">
                  {appliedCoupon ? appliedCoupon.badge : "PASS"}
                </p>
              </div>
            </div>

            {/* Badan Utama Kanan (x: 31.8% .. 94.5%, y: 15% .. 85%) */}
            <div className="absolute left-[31.8%] right-[5.5%] top-[15%] bottom-[15%] flex flex-col items-center justify-center text-center px-1">
              {appliedCoupon ? (
                <div className="relative w-full h-full flex flex-col items-center justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setCouponError("");
                      onApplyCoupon(null);
                    }}
                    title="Hapus kupon"
                    aria-label="Hapus kupon"
                    className="absolute top-0 right-0 w-6 h-6 rounded-full border border-white/80 bg-black/55 hover:bg-white hover:text-zinc-950 text-white flex items-center justify-center transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>

                  <p className="text-[8px] font-poppins-semi tracking-[0.2em] text-white/95 uppercase leading-none drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                    HEMAT {formatIDR(appliedDiscount)}
                  </p>
                  <p className="text-lg sm:text-xl font-poppins-semi tracking-[0.14em] text-white uppercase leading-tight mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                    {appliedCoupon.code}
                  </p>
                  <p className="text-[9.5px] text-white/90 font-poppins-medium truncate max-w-full px-2 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                    {appliedCoupon.title}
                  </p>
                </div>
              ) : !authUser ? (
                <div className="w-full flex flex-col items-center justify-center">
                  <p className="text-[7.5px] font-poppins-semi tracking-[0.2em] text-white/95 uppercase leading-none drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                    MEMBER VOUCHER PASS
                  </p>
                  <p className="text-xs sm:text-sm font-poppins-semi tracking-[0.12em] text-white uppercase leading-tight mt-0.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                    WAJIB AKUN GOOGLE
                  </p>

                  <button
                    type="button"
                    disabled={connectingGoogle}
                    onClick={handleConnectGoogle}
                    className="mt-2 h-7 sm:h-8 px-3 rounded-sm bg-white hover:bg-zinc-100 disabled:opacity-70 text-zinc-950 transition-colors text-[10px] sm:text-[11px] font-poppins-semi tracking-wide flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <svg
                      className="w-3.5 h-3.5 flex-shrink-0"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                      />
                    </svg>
                    <span>
                      {connectingGoogle
                        ? "Menghubungkan..."
                        : "Sambungkan Google"}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center justify-center">
                  <p className="text-[7.5px] font-poppins-semi tracking-[0.22em] text-white/95 uppercase leading-none drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                    TICKET TO THE
                  </p>
                  <p className="text-sm sm:text-base font-poppins-semi tracking-[0.16em] text-white uppercase leading-tight mt-0.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                    DISKON
                  </p>

                  <form
                    onSubmit={handleApplyByCode}
                    className="flex items-center gap-1.5 w-full mt-2"
                  >
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => {
                        setCodeInput(e.target.value.toUpperCase());
                        if (couponError) setCouponError("");
                      }}
                      placeholder="MASUKKAN KODE"
                      className="flex-1 min-w-0 h-7 sm:h-8 px-2 text-[10px] sm:text-[11px] tracking-[0.08em] rounded-sm bg-black/65 backdrop-blur-md border border-white/55 text-white placeholder:text-white/65 focus:outline-none focus:border-white uppercase font-poppins-semi"
                    />
                    <button
                      type="submit"
                      disabled={validatingCode}
                      className="h-7 sm:h-8 px-2.5 rounded-sm bg-white text-zinc-950 hover:bg-zinc-200 disabled:opacity-65 transition-colors text-[10px] font-poppins-semi tracking-wider uppercase flex-none shadow-sm"
                    >
                      {validatingCode ? "..." : "Pakai"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {!authUser && !couponError && (
        <p className="text-[11px] text-zinc-500 text-center">
          Checkout biasa tetap bisa tanpa login — sambungkan Google atau{" "}
          <Link
            href="/login?next=/cart"
            className="text-zinc-300 hover:text-white underline underline-offset-2"
          >
            Sign In
          </Link>{" "}
          jika ingin klaim kupon.
        </p>
      )}

      {couponError && (
        <p className="text-[11px] text-rose-400 font-poppins-medium text-center">
          {couponError}
        </p>
      )}
    </div>
  );
};

export default CouponTicketSection;
