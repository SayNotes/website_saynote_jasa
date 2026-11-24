/**
 * Resizes and compresses an uploaded image File to a lightweight WebP data URL
 * directly in the browser, preserving PNG transparency and preventing localStorage bloat.
 */
export async function compressImageFile(
  file: File,
  options: { maxSize?: number; quality?: number } = {}
): Promise<string> {
  const maxSize = options.maxSize ?? 512;
  const quality = options.quality ?? 0.82;

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();

    img.onload = () => {
      try {
        URL.revokeObjectURL(objectUrl);
        let { naturalWidth: w, naturalHeight: h } = img;
        if (w > maxSize || h > maxSize) {
          const ratio = Math.min(maxSize / w, maxSize / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context unavailable"));
          return;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        // WebP supports alpha transparency & produces ~5x smaller output than PNG
        const webpData = canvas.toDataURL("image/webp", quality);
        if (webpData.startsWith("data:image/webp")) {
          resolve(webpData);
        } else {
          resolve(canvas.toDataURL("image/png"));
        }
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      // Fallback to raw FileReader
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Failed to read image"));
      reader.readAsDataURL(file);
    };

    img.src = objectUrl;
  });
}
