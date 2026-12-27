/** Mengecilkan foto di browser sebelum dikirim, supaya cepat terkirim dan ringan disimpan. */
export async function kecilkanFoto(file: File, sisi = 1200): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, sisi / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    const g = c.getContext("2d");
    if (!g) return file;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.82));
    return blob ? new File([blob], "foto.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}
