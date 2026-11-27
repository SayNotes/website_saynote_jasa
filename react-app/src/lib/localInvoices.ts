export interface SavedLocalInvoice {
  invoice: string;
  game: string;
  item: string;
  date: string;
}

const STORAGE_KEY = "saynote_recent_invoices_v2";
const LEGACY_KEY = "saynote_recent_invoices_v1";

export function readRecentLocalInvoices(): SavedLocalInvoice[] {
  if (typeof window === "undefined") return [];
  try {
    localStorage.removeItem(LEGACY_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function saveRecentLocalInvoice(entry: SavedLocalInvoice) {
  if (typeof window === "undefined" || !entry.invoice) return;
  try {
    const prev = readRecentLocalInvoices().filter(
      (x) => x.invoice.toUpperCase() !== entry.invoice.toUpperCase()
    );
    const next = [entry, ...prev].slice(0, 5);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota
  }
}

export function removeRecentLocalInvoice(invoice: string) {
  if (typeof window === "undefined") return;
  try {
    const next = readRecentLocalInvoices().filter(
      (x) => x.invoice.toUpperCase() !== invoice.toUpperCase()
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}
