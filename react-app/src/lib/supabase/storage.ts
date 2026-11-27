import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { compressImageFile } from "@/utils/imageCompress";

export type MediaFolder = "proofs" | "services" | "banners" | "variants";

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, b64] = dataUrl.split(",");
  const mimeMatch = /data:(.*?);base64/.exec(meta || "");
  const mime = mimeMatch ? mimeMatch[1] : "image/webp";
  const bin = atob(b64 || "");
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function generateSecureTokenHex(byteLength = 12): string {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint8Array(byteLength);
    crypto.getRandomValues(buf);
    return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Compresses an uploaded image to lightweight WebP/PNG on the client,
 * uploads it to Supabase Storage bucket `joki-media` with a CSPRNG path,
 * and returns its public CDN URL.
 */
export async function uploadImageToStorage(
  file: File,
  folder: MediaFolder,
  opts?: { maxSize?: number; quality?: number }
): Promise<string> {
  const compressedDataUrl = await compressImageFile(file, {
    maxSize: opts?.maxSize ?? 1280,
    quality: opts?.quality ?? 0.84,
  });

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return compressedDataUrl;
  }

  const blob = dataUrlToBlob(compressedDataUrl);
  const ext = blob.type === "image/png" ? "png" : "webp";
  const rand = generateSecureTokenHex(12);
  const filePath = `${folder}/${Date.now()}-${rand}.${ext}`;

  const { error } = await supabase.storage
    .from("joki-media")
    .upload(filePath, blob, {
      contentType: blob.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    throw new Error(error.message || "Gagal mengunggah gambar ke Supabase Storage");
  }

  const { data } = supabase.storage.from("joki-media").getPublicUrl(filePath);
  return data.publicUrl;
}
