// Nota pesanan SayNote: teks WhatsApp yang rapi + gambar nota (PNG) via <canvas>.
// Tanpa dependensi tambahan, berjalan di browser.

export interface NotaItem {
  name: string;
  game?: string;
  qty: number;
  price: number;
}

export interface NotaData {
  invoiceId: string;
  customer: string;
  date?: Date;
  paymentMethod?: string;
  items: NotaItem[];
  subTotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  notes?: string;
}

const SITE = "saynotejasa.my.id";

export const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d) + " WIB";

export const cekOrderUrl = (invoiceId: string) =>
  `https://${SITE}/cek-order?id=${encodeURIComponent(invoiceId)}`;

/* ------------------------------------------------------------------ */
/* Teks WhatsApp                                                       */
/* ------------------------------------------------------------------ */

const LINE = "━━━━━━━━━━━━━━━━━━━━";

export function buildOrderWaText(d: NotaData): string {
  const date = d.date ?? new Date();
  const out: string[] = [];

  out.push("Halo Admin *SAYNOTE JOKI* 👋");
  out.push("Saya mau konfirmasi pesanan berikut:");
  out.push("");
  out.push("🧾 *NOTA PESANAN*");
  out.push(LINE);
  out.push(`Invoice   : *${d.invoiceId}*`);
  out.push(`Tanggal   : ${formatDate(date)}`);
  out.push(`Pemesan   : ${d.customer}`);
  out.push(`Pembayaran: ${d.paymentMethod || "QRIS"} (biaya admin Rp 0)`);
  out.push(LINE);
  out.push("");
  out.push("🎮 *Layanan Joki*");

  d.items.forEach((it, i) => {
    out.push(`${i + 1}. *${it.name}*`);
    const meta = [it.game, `${it.qty} \u00D7 ${formatIDR(it.price)}`]
      .filter(Boolean)
      .join(" · ");
    out.push(`    ${meta}`);
    out.push(`    = ${formatIDR(it.price * it.qty)}`);
  });

  out.push("");
  out.push(LINE);
  out.push(`Subtotal  : ${formatIDR(d.subTotal)}`);
  if (d.discount > 0) {
    out.push(
      `Potongan  : -${formatIDR(d.discount)}${
        d.couponCode ? ` (kupon ${d.couponCode})` : ""
      }`
    );
  }
  out.push(`💰 *TOTAL BAYAR: ${formatIDR(d.total)}*`);
  out.push(LINE);

  out.push("");
  out.push(`📝 Catatan: ${d.notes?.trim() || "-"}`);
  out.push("");
  out.push("*Langkah selanjutnya:*");
  out.push("1️⃣ Bayar via QRIS sesuai total di atas");
  out.push("2️⃣ Kirim bukti bayar di chat ini");
  out.push("3️⃣ Kirim detail akun & jam main aman");
  out.push("");
  out.push(`🔎 Cek progres: ${cekOrderUrl(d.invoiceId)}`);
  out.push("");
  out.push("_Terima kasih sudah order di SayNote!_");

  return out.join("\n");
}

export function buildOrderWaUrl(waNumber: string, d: NotaData): string {
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(
    buildOrderWaText(d)
  )}`;
}

/* ------------------------------------------------------------------ */
/* Gambar nota (PNG)                                                   */
/* Gaya mengikuti logo SAYNOTE: garis tinta tebal, es-cyan, kilau emas. */
/* ------------------------------------------------------------------ */

const W = 640; // lebar kertas (px logis); digambar 2x agar tajam
const PAD = 44;
const R = W - PAD;
const MARGIN = 40;
const C = {
  bg: "#080b0e",
  dot: "#151b20",
  paper: "#FBFEFF",
  ink: "#06222c",
  muted: "#5B6B73",
  rule: "#DCE6EA",
  cyan: "#7ddcf3",
  cyanTint: "#E4F8FD",
  gold: "#f3cf6a",
};

// Font dimuat sendiri dari /public/fonts/nota (lisensi SIL OFL), jadi nota
// tampil sama di semua perangkat, tidak tergantung font halaman.
const SANS_FAMILY = "SayNoteNota";
const MONO_FAMILY = "SayNoteNotaMono";
const SANS = `${SANS_FAMILY}, Poppins, Arial, sans-serif`;
const MONO = `${MONO_FAMILY}, "JetBrains Mono", Consolas, monospace`;
const FONT_FILES: Array<[string, string, number]> = [
  [SANS_FAMILY, "poppins-latin-400-normal", 400],
  [SANS_FAMILY, "poppins-latin-500-normal", 500],
  [SANS_FAMILY, "poppins-latin-600-normal", 600],
  [SANS_FAMILY, "poppins-latin-700-normal", 700],
  [SANS_FAMILY, "poppins-latin-800-normal", 800],
  [MONO_FAMILY, "jetbrains-mono-latin-500-normal", 500],
  [MONO_FAMILY, "jetbrains-mono-latin-700-normal", 700],
];
let fontsLoading: Promise<void> | null = null;

function ensureNotaFonts(): Promise<void> {
  if (typeof document === "undefined" || typeof FontFace === "undefined") {
    return Promise.resolve();
  }
  if (!fontsLoading) {
    fontsLoading = Promise.all(
      FONT_FILES.map(async ([family, file, weight]) => {
        const face = new FontFace(
          family,
          `url(/fonts/nota/${file}.woff2) format("woff2")`,
          { weight: String(weight), style: "normal" }
        );
        await face.load();
        document.fonts.add(face);
      })
    )
      .then(() => undefined)
      .catch(() => {
        fontsLoading = null; // coba lagi lain kali; sementara pakai fallback
      });
  }
  return fontsLoading ?? Promise.resolve();
}

let logoLoading: Promise<HTMLImageElement | null> | null = null;
function loadLogo(): Promise<HTMLImageElement | null> {
  if (!logoLoading) {
    logoLoading = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = "/images/logo-saynote.png";
    });
  }
  return logoLoading;
}

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };

function wrap(ctx: Ctx, text: string, maxW: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Bintang kilau 4 sudut seperti di logo SAYNOTE. */
function sparkle(ctx: Ctx, x: number, y: number, r: number) {
  const k = r * 0.28;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + k, y - k, x + r, y);
  ctx.quadraticCurveTo(x + k, y + k, x, y + r);
  ctx.quadraticCurveTo(x - k, y + k, x - r, y);
  ctx.quadraticCurveTo(x - k, y - k, x, y - r);
  ctx.closePath();
  ctx.fillStyle = C.gold;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.strokeStyle = C.ink;
  ctx.stroke();
  ctx.restore();
}

interface Layout {
  height: number;
  perfs: number[]; // posisi garis sobekan (untuk lekukan tiket)
}

/** Menggambar isi nota; kalau draw=false hanya menghitung ukuran. */
function layout(
  ctx: Ctx,
  d: NotaData,
  draw: boolean,
  logo: HTMLImageElement | null
): Layout {
  const perfs: number[] = [];
  let y = 0;

  const font = (fam: string, size: number, weight: number, spacing = 0) => {
    ctx.font = `${weight} ${size}px ${fam}`;
    ctx.letterSpacing = `${spacing}px`;
  };
  const text = (
    s: string,
    x: number,
    fam: string,
    size: number,
    weight: number,
    color: string,
    align: CanvasTextAlign = "left",
    spacing = 0
  ) => {
    font(fam, size, weight, spacing);
    if (!draw) return;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(s, x, y);
  };
  const perforation = () => {
    y += 26;
    perfs.push(y);
    if (draw) {
      ctx.save();
      ctx.strokeStyle = C.rule;
      ctx.lineWidth = 2;
      ctx.setLineDash([2, 8]);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(26, y);
      ctx.lineTo(W - 26, y);
      ctx.stroke();
      ctx.restore();
    }
    y += 26;
  };

  /* --- Kepala: logo --- */
  y = 34;
  const logoW = 290;
  const logoH = logo ? (logo.height / logo.width) * logoW : 70;
  if (draw) {
    if (logo) ctx.drawImage(logo, (W - logoW) / 2, y, logoW, logoH);
    else {
      y += 52;
      text("SAYNOTE", W / 2, SANS, 48, 800, C.ink, "center");
      y -= 52;
    }
    sparkle(ctx, PAD + 22, y + 18, 11);
    sparkle(ctx, R - 18, y + logoH - 10, 8);
  }
  y += logoH + 26;
  text("NOTA PESANAN  ·  JASA JOKI GAME", W / 2, MONO, 12, 700, C.muted, "center", 2);
  perforation();

  /* --- Invoice + status --- */
  y += 6;
  text("NO. INVOICE", PAD, SANS, 11, 600, C.muted, "left", 1.5);
  // pil status
  font(MONO, 11, 700, 1);
  const status = "BELUM DIBAYAR";
  const sw = ctx.measureText(status).width + 26;
  if (draw) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(R - sw, y - 4, sw, 30, 15);
    ctx.fillStyle = C.gold;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = C.ink;
    ctx.stroke();
    ctx.restore();
  }
  const yPill = y;
  y += 15;
  text(status, R - sw / 2, MONO, 11, 700, C.ink, "center", 1);
  y = yPill + 34;
  text(d.invoiceId, PAD, MONO, 32, 700, C.ink, "left", 0.5);

  // meta 3 kolom
  y += 34;
  const colW = (R - PAD) / 3;
  const meta: Array<[string, string]> = [
    ["TANGGAL", formatDate(d.date ?? new Date()).replace(" WIB", "")],
    ["PEMESAN", d.customer],
    ["BAYAR VIA", `${d.paymentMethod || "QRIS"} · Rp 0 admin`],
  ];
  meta.forEach(([k], i) => text(k, PAD + colW * i, SANS, 11, 600, C.muted, "left", 1.5));
  y += 22;
  meta.forEach(([, v], i) => {
    font(SANS, 14, 500);
    let val = v;
    while (ctx.measureText(val).width > colW - 12 && val.length > 4) {
      val = val.slice(0, -2) + "…";
      val = val.replace(/.…$/, "…");
    }
    text(val, PAD + colW * i, SANS, 14, 500, C.ink);
  });
  perforation();

  /* --- Daftar layanan --- */
  y += 4;
  text("LAYANAN", PAD, SANS, 11, 600, C.muted, "left", 1.5);
  text(`${d.items.length} item`, R, MONO, 12, 500, C.muted, "right");
  y += 30;

  d.items.forEach((it, idx) => {
    font(SANS, 17, 600);
    const lines = wrap(ctx, it.name, R - PAD - 140);
    lines.forEach((ln, i) => {
      text(ln, PAD, SANS, 17, 600, C.ink);
      if (i === 0) text(formatIDR(it.price * it.qty), R, MONO, 16, 700, C.ink, "right");
      y += 24;
    });
    // chip game + harga satuan
    y += 2;
    let x = PAD;
    if (it.game) {
      font(SANS, 11, 600, 0.5);
      const label = it.game.toUpperCase();
      const cw = ctx.measureText(label).width + 16;
      if (draw) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y - 15, cw, 22, 6);
        ctx.fillStyle = C.cyanTint;
        ctx.fill();
        ctx.restore();
      }
      text(label, x + 8, SANS, 11, 600, C.ink, "left", 0.5);
      x += cw + 10;
    }
    text(`${it.qty} × ${formatIDR(it.price)}`, x, MONO, 13, 500, C.muted);
    y += 20;
    if (idx < d.items.length - 1) {
      if (draw) {
        ctx.fillStyle = C.rule;
        ctx.fillRect(PAD, y, R - PAD, 1);
      }
      y += 26;
    }
  });

  /* --- Ringkasan --- */
  y += 30;
  const sumRow = (label: string, value: string) => {
    text(label, PAD, SANS, 14, 400, C.muted);
    font(SANS, 14, 400);
    const lw = ctx.measureText(label).width;
    text(value, R, MONO, 14, 500, C.ink, "right");
    font(MONO, 14, 500);
    const vw = ctx.measureText(value).width;
    if (draw) {
      // garis titik penghubung ala struk
      ctx.save();
      ctx.strokeStyle = C.rule;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([1, 5]);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(PAD + lw + 10, y - 4);
      ctx.lineTo(R - vw - 10, y - 4);
      ctx.stroke();
      ctx.restore();
    }
    y += 28;
  };
  sumRow("Subtotal", formatIDR(d.subTotal));
  if (d.discount > 0) {
    sumRow(
      d.couponCode ? `Potongan · ${d.couponCode}` : "Potongan",
      `-${formatIDR(d.discount)}`
    );
  }

  // pita total
  y += 6;
  const bandH = 68;
  const bandX = PAD - 14;
  const bandW = R - PAD + 28;
  if (draw) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bandX, y, bandW, bandH, 16);
    ctx.fillStyle = C.ink;
    ctx.fill();
    ctx.restore();
    sparkle(ctx, bandX + bandW - 4, y + 2, 12);
  }
  const bandTop = y;
  y = bandTop + bandH / 2 + 6;
  text("TOTAL BAYAR", PAD, SANS, 13, 700, C.cyanTint, "left", 2);
  y = bandTop + bandH / 2 + 11;
  text(formatIDR(d.total), R, MONO, 30, 700, C.cyan, "right");
  y = bandTop + bandH;

  /* --- Catatan --- */
  if (d.notes?.trim()) {
    y += 34;
    text("CATATAN", PAD, SANS, 11, 600, C.muted, "left", 1.5);
    y += 22;
    font(SANS, 14, 400);
    wrap(ctx, d.notes.trim(), R - PAD).forEach((ln) => {
      text(ln, PAD, SANS, 14, 400, C.ink);
      y += 21;
    });
    y -= 21;
  }
  perforation();

  /* --- Kaki --- */
  y += 2;
  text("Lacak progres pakai kode invoice di", W / 2, SANS, 13, 400, C.muted, "center");
  y += 24;
  text("saynotejasa.my.id/cek-order", W / 2, MONO, 15, 700, C.ink, "center");
  y += 26;
  text("Simpan nota ini sebagai bukti pemesanan.", W / 2, SANS, 12, 400, C.muted, "center");
  y += 36;

  ctx.letterSpacing = "0px";
  return { height: y, perfs };
}

/** Kertas tiket: outline tinta tebal + bayangan keras + lekukan di sisi. */
function drawPaper(ctx: Ctx, h: number, perfs: number[]) {
  const r = 22;
  const notch = 13;
  // bayangan keras ala stiker
  ctx.beginPath();
  ctx.roundRect(7, 7, W, h, r);
  ctx.fillStyle = C.ink;
  ctx.fill();
  // kertas
  ctx.beginPath();
  ctx.roundRect(0, 0, W, h, r);
  ctx.fillStyle = C.paper;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.ink;
  ctx.stroke();
  // lekukan tiket di tiap garis sobekan
  perfs.forEach((py) => {
    [0, W].forEach((px) => {
      ctx.beginPath();
      ctx.arc(px, py, notch, 0, Math.PI * 2);
      ctx.fillStyle = C.bg;
      ctx.fill();
      ctx.beginPath();
      if (px === 0) ctx.arc(px, py, notch, -Math.PI / 2, Math.PI / 2);
      else ctx.arc(px, py, notch, Math.PI / 2, (Math.PI * 3) / 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = C.ink;
      ctx.stroke();
    });
  });
}

/** Membuat gambar nota PNG dari data pesanan. */
export async function renderNotaPng(d: NotaData): Promise<Blob> {
  const [, logo] = await Promise.all([ensureNotaFonts(), loadLogo()]);
  const scale = 2;

  const probe = document.createElement("canvas").getContext("2d") as Ctx;
  const { height, perfs } = layout(probe, d, false, logo);
  const paperH = Math.ceil(height);

  const fullW = W + MARGIN * 2 + 7;
  const fullH = paperH + MARGIN * 2 + 7;
  const canvas = document.createElement("canvas");
  canvas.width = fullW * scale;
  canvas.height = fullH * scale;
  const ctx = canvas.getContext("2d") as Ctx;
  ctx.scale(scale, scale);

  // latar gelap bertitik seperti tema website
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, fullW, fullH);
  ctx.fillStyle = C.dot;
  for (let gy = 12; gy < fullH; gy += 22) {
    for (let gx = 12; gx < fullW; gx += 22) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  ctx.translate(MARGIN, MARGIN);
  drawPaper(ctx, paperH, perfs);
  ctx.textBaseline = "alphabetic";
  layout(ctx, d, true, logo);

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Gagal membuat gambar"))),
      "image/png"
    )
  );
}

export const notaFileName = (invoiceId: string) =>
  `Nota-${invoiceId.replace(/[^A-Za-z0-9-]/g, "")}.png`;

/** Unduh nota sebagai file PNG. */
export async function downloadNota(d: NotaData) {
  const blob = await renderNotaPng(d);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = notaFileName(d.invoiceId);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * Bagikan gambar nota lewat menu share bawaan HP (bisa pilih WhatsApp).
 * Mengembalikan false bila perangkat tidak mendukung berbagi file.
 */
export async function shareNota(d: NotaData): Promise<boolean> {
  const blob = await renderNotaPng(d);
  const file = new File([blob], notaFileName(d.invoiceId), {
    type: "image/png",
  });
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };
  if (!nav.share || !nav.canShare?.({ files: [file] })) return false;
  try {
    await nav.share({
      files: [file],
      title: `Nota ${d.invoiceId}`,
      text: `Nota pesanan ${d.invoiceId} — SayNote Joki`,
    });
  } catch {
    // dibatalkan pengguna: abaikan
  }
  return true;
}
