// Réduit une photo dans le navigateur avant l'envoi (1600 px max, JPEG ou WebP).
// Les photos de téléphone font souvent 3 à 8 Mo : réduites, elles passent toutes en un seul envoi.
// Tout format lisible par le navigateur (GIF, BMP, AVIF, HEIC sur iPhone…) est converti en JPEG ou WebP.
export async function compressImage(file: File, max = 1600): Promise<File> {
  if (!file.type.startsWith("image/") && !/\.(heic|heif|avif|bmp|gif|tiff?)$/i.test(file.name)) return file;
  const native = /^image\/(jpeg|png|webp)$/.test(file.type);
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (native && scale === 1 && file.size < 600_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    const keepAlpha = file.type === "image/png" || file.type === "image/webp" || file.type === "image/gif";
    if (!keepAlpha) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const type = keepAlpha ? "image/webp" : "image/jpeg";
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.85));
    if (!blob || (native && blob.size >= file.size)) return file;
    return new File([blob], file.name.replace(/\.\w+$/, keepAlpha ? ".webp" : ".jpg"), { type });
  } catch {
    return file;
  }
}

// Remplace le fichier d'un <input type="file"> par sa version réduite.
export async function shrinkInput(input: HTMLInputElement, max = 1600): Promise<File | null> {
  const f = input.files?.[0];
  if (!f) return null;
  const small = await compressImage(f, max);
  if (small !== f) {
    const dt = new DataTransfer();
    dt.items.add(small);
    input.files = dt.files;
  }
  return small;
}
