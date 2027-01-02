import type { OrderStatus } from "@/store/ReduxProvider";

/** Catatan otomatis yang dibaca pembeli di Cek Order, sesuai tahap pesanan */
const AUTO_ORDER_NOTES: Record<OrderStatus, string> = {
  // Sama persis dengan teks yang ditulis database saat pesanan dibuat
  WaitingPayment:
    "Pesanan diterima, menunggu konfirmasi pembayaran & koordinasi akun di WhatsApp.",
  Queued: "Pembayaran diterima. Pesanan sudah masuk antrian pengerjaan.",
  InProgress:
    "Pesanan sedang dikerjakan. Kabar progres dikirim lewat WhatsApp.",
  Completed: "Pesanan sudah selesai. Terima kasih sudah order di SayNote!",
  Cancelled:
    "Pesanan dibatalkan. Hubungi Admin lewat WhatsApp kalau ada pertanyaan.",
};

const AUTO_NOTE_TEXTS = new Set(Object.values(AUTO_ORDER_NOTES));

/**
 * Catatan otomatis mengikuti status terbaru, termasuk pada order lama yang teksnya
 * tertinggal di tahap sebelumnya. Catatan yang ditulis sendiri tidak diubah.
 */
export function resolveOrderNote(
  status: OrderStatus,
  note?: string | null
): string | undefined {
  const text = note?.trim();
  if (!text) return undefined;
  return AUTO_NOTE_TEXTS.has(text) ? AUTO_ORDER_NOTES[status] ?? text : text;
}
