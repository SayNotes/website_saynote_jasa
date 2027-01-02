/** Samakan ke format internasional tanpa "+": 0812…, 812…, dan +62 0812… menjadi 62812… */
export const normalizeWhatsappNumber = (raw: string): string => {
  const isInternational = /^\s*(\+|00)/.test(raw);
  const digits = raw.replace(/\D/g, "").replace(/^00/, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("620")) return `62${digits.slice(3)}`;
  if (!isInternational && digits.startsWith("8")) return `62${digits}`;
  return digits;
};

export const isValidWhatsappNumber = (raw: string): boolean => {
  const number = normalizeWhatsappNumber(raw);
  return number.startsWith("62")
    ? /^628\d{7,11}$/.test(number)
    : /^[1-9]\d{8,14}$/.test(number);
};

export const WHATSAPP_FORMAT_ERROR =
  "Nomornya belum benar. Contoh: 081234567890. Nomor luar negeri diawali +kode negara.";
