import type { ProductVariant } from "@/data/products";

/**
 * Parses Rupiah shorthand & formatted currency strings into integer IDR.
 * Supports: "7k", "7.5k", "15.000", "Rp 15.000", "Rp. 7.500", "90", "80 / Item"
 */
export function parsePriceToken(raw: string): number {
  const cleaned = raw
    .toLowerCase()
    .replace(/rp\.?/g, "")
    .replace(/\/.*$/, "")
    .trim();

  const kMatch = cleaned.match(/^(\d+(?:[.,]\d+)?)\s*(k|rb)\b/);
  if (kMatch) {
    const num = parseFloat(kMatch[1].replace(",", "."));
    return Number.isFinite(num) ? Math.round(num * 1000) : 0;
  }

  const digits = cleaned.replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

/**
 * Parses a pasted multiline pricelist into structured ProductVariant rows.
 * Supports:
 * - "Act 1: Rp. 15.000"
 * - "Daily = 7k"
 * - "harian - 5k"
 * - "Main Quest = 20k - 30k"
 * - "Liyue: Rp. 80 / Item"
 * - Two-line format:
 *   "Act 1: The Sacred Breeze So Often Breathes"
 *   "Harga: Rp 7.000"
 */
export function parsePricelistText(rawText: string): ProductVariant[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const variants: ProductVariant[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Skip section headings / decorative lines that don't have prices
    const nextLine = lines[i + 1] || "";

    // Case 1: Two-line format ("Title" followed by "Harga: Rp 7.000")
    if (/^harga\s*[:=-]/i.test(nextLine)) {
      const pricePart = nextLine.replace(/^harga\s*[:=-]\s*/i, "").trim();
      const { price, maxPrice, unitLabel } = extractPriceRange(pricePart);
      if (price > 0) {
        variants.push({
          id: `v-${Date.now()}-${variants.length + 1}`,
          label: line.replace(/^[-•📌✔️]+\s*/, "").trim(),
          price,
          maxPrice,
          unitLabel,
        });
        i++; // consume nextLine
        continue;
      }
    }

    // Skip standalone "Harga:" if somehow orphaned
    if (/^harga\s*[:=-]/i.test(line)) continue;

    // Case 2: Single-line "Label: Price" or "Label = Price" or "Label - Price"
    // Prefer ":" or "=" first, then " - " or trailing price token
    let label = "";
    let priceStr = "";

    const colonOrEq = line.match(/^(.+?)\s*[:=]\s*(.+)$/);
    if (colonOrEq && /\d/.test(colonOrEq[2])) {
      label = colonOrEq[1];
      priceStr = colonOrEq[2];
    } else {
      const dashMatch = line.match(/^(.+?)\s+[-–—]\s+(.+)$/);
      if (dashMatch && /\d/.test(dashMatch[2])) {
        label = dashMatch[1];
        priceStr = dashMatch[2];
      } else {
        // Fallback: "mingguan 25k"
        const spacePrice = line.match(/^(.+?)\s+((?:rp\.?\s*)?\d[\d.,]*(?:\s*(?:k|rb))?(?:\s*[-–]\s*(?:rp\.?\s*)?\d[\d.,]*(?:\s*(?:k|rb))?)?(?:\s*\/\s*\w+)?)$/i);
        if (spacePrice) {
          label = spacePrice[1];
          priceStr = spacePrice[2];
        }
      }
    }

    if (label && priceStr) {
      const { price, maxPrice, unitLabel } = extractPriceRange(priceStr);
      if (price > 0) {
        variants.push({
          id: `v-${Date.now()}-${variants.length + 1}`,
          label: label.replace(/^[-•📌✔️]+\s*/, "").trim(),
          price,
          maxPrice,
          unitLabel,
        });
      }
    }
  }

  return variants;
}

function extractPriceRange(raw: string): {
  price: number;
  maxPrice?: number;
  unitLabel?: string;
} {
  let unitLabel: string | undefined;
  const unitMatch = raw.match(/\/\s*([a-zA-Z0-9\s]+)$/);
  if (unitMatch) {
    unitLabel = unitMatch[1].trim();
  }

  const withoutUnit = raw.replace(/\/.*$/, "").trim();
  const rangeParts = withoutUnit.split(/\s*[-–—]\s*/);

  if (rangeParts.length === 2 && /\d/.test(rangeParts[0]) && /\d/.test(rangeParts[1])) {
    const minVal = parsePriceToken(rangeParts[0]);
    const maxVal = parsePriceToken(rangeParts[1]);
    if (minVal > 0 && maxVal > minVal) {
      return { price: minVal, maxPrice: maxVal, unitLabel };
    }
  }

  const price = parsePriceToken(withoutUnit);
  return { price, unitLabel };
}
