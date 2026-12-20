// Réduit une photo dans le navigateur avant l'envoi (1600 px max, JPEG ou WebP).
// Les photos de téléphone font souvent 3 à 8 Mo : réduites, elles passent toutes en un seul envoi.
export async function compressImage(file: File, max = 1600): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 600_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    const keepAlpha = file.type !== "image/jpeg";
    if (!keepAlpha) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const type = keepAlpha ? "image/webp" : "image/jpeg";
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, keepAlpha ? ".webp" : ".jpg"), { type });
  } catch {
    return file;
  }
}

// Remplace le fichier d'un <input type="file"> par sa version réduite.
export async function shrinkInput(input: HTMLInputElement): Promise<File | null> {
  const f = input.files?.[0];
  if (!f) return null;
  const small = await compressImage(f);
  if (small !== f) {
    const dt = new DataTransfer();
    dt.items.add(small);
    input.files = dt.files;
  }
  return small;
}
