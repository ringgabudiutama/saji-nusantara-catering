/** Foto lama di database yang tidak cocok dengan nama menunya, ditukar dengan foto yang benar. */
const GANTI: Record<string, string> = {
  "photo-1547592180-85f173990554": "/foto/rawon.jpg",
  "photo-1598515214211-89d3c73ae83b": "/foto/ayam-bakar.jpg",
  "photo-1546069901-ba9599a7e63c": "/foto/nasi-kotak.jpg",
  "photo-1555244162-803834f70033": "/foto/prasmanan-melati.jpg",
  "photo-1533777324565-a040eb52facd": "/foto/prasmanan-cempaka.jpg",
  "photo-1565299624946-b28f40a0ae38": "/foto/tumpeng.jpg",
  "photo-1551024506-0bccd828d307": "/foto/pisang-goreng.jpg",
  "photo-1497534446932-c925b458314e": "/foto/es-dawet.jpg",
};

export function fotoMenu(url: string): string {
  const id = url.match(/photo-[0-9]+-[0-9a-f]+/)?.[0];
  return (id && GANTI[id]) || url;
}

/** Foto depan dan logo: pakai bawaan desain, kecuali pemilik sudah menggantinya sendiri. */
export const fotoDepan = (url: string) => (!url || url.includes("photo-1546069901") ? "/foto/koki.jpg" : url);
export const logoSitus = (url: string) => (!url || url.startsWith("/uploads/") ? "" : url);
