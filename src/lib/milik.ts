import { cookies } from "next/headers";
import { COOKIE_PESANAN, COOKIE_RESERVASI } from "./const";

/** Pesanan dan reservasi yang dibuat dari browser ini, supaya datanya tidak bisa dibaca orang lain. */
async function baca(nama: string): Promise<string[]> {
  const isi = (await cookies()).get(nama)?.value ?? "";
  return isi.split(",").filter((s) => /^[A-Za-z0-9-]{6,40}$/.test(s)).slice(0, 20);
}

async function tambah(nama: string, nilai: string) {
  const lama = await baca(nama);
  const baru = [nilai, ...lama.filter((s) => s !== nilai)].slice(0, 20);
  (await cookies()).set(nama, baru.join(","), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
}

export const pesananSaya = () => baca(COOKIE_PESANAN);
export const reservasiSaya = () => baca(COOKIE_RESERVASI);
export const tandaiPesanan = (code: string) => tambah(COOKIE_PESANAN, code);
export const tandaiReservasi = (id: string) => tambah(COOKIE_RESERVASI, id);
