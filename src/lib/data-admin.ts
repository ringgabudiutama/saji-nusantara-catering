import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { peran } from "./auth";
import { pesananSaya, reservasiSaya } from "./milik";
import { pesananContoh, reservasiContoh } from "./contoh";

export const COOKIE_UBAH = "saji_coba_ubah";

/** Status yang diubah pengunjung saat mode coba, disimpan hanya di browsernya sendiri. */
export async function ubahanCoba(): Promise<Record<string, string>> {
  try {
    return JSON.parse((await cookies()).get(COOKIE_UBAH)?.value ?? "{}");
  } catch {
    return {};
  }
}

const urutBaru = <T extends { createdAt: Date }>(a: T, b: T) => b.createdAt.getTime() - a.createdAt.getTime();

export async function ambilPesanan() {
  const include = { items: { select: { id: true, name: true, price: true, qty: true } } };
  if ((await peran()) === "admin") return prisma.order.findMany({ orderBy: { createdAt: "desc" }, include });

  const [milik, ubah] = await Promise.all([
    prisma.order.findMany({ where: { code: { in: await pesananSaya() } }, include }),
    ubahanCoba(),
  ]);
  return [...milik, ...pesananContoh().map((o) => ({ ...o, status: ubah[o.id] ?? o.status }))].sort(urutBaru);
}

export async function ambilReservasi() {
  if ((await peran()) === "admin") return prisma.reservation.findMany({ orderBy: { createdAt: "desc" } });

  const [milik, ubah] = await Promise.all([
    prisma.reservation.findMany({ where: { id: { in: await reservasiSaya() } } }),
    ubahanCoba(),
  ]);
  return [...milik, ...reservasiContoh().map((r) => ({ ...r, status: ubah[r.id] ?? r.status }))].sort(urutBaru);
}
