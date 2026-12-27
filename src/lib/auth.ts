import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, COOKIE_COBA } from "./const";

export { COOKIE };

/** Tidak ada kunci bawaan yang tertulis di kode. Cadangannya diambil dari alamat database, yang juga rahasia. */
const secret = () =>
  process.env.ADMIN_SECRET || createHash("sha256").update(`saji:${process.env.DATABASE_URL ?? ""}`).digest("hex");

const tandaTangan = (isi: string) => createHmac("sha256", secret()).update(isi).digest("hex");

export const tokenAdmin = () => tandaTangan("admin");
export const tokenCoba = () => tandaTangan("coba");

const sama = (a: string | undefined, b: string) => {
  if (!a) return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export const passcodeTerpasang = () => Boolean(process.env.ADMIN_PASSCODE);

export const cekPasscode = (input: string) =>
  passcodeTerpasang() && sama(input, process.env.ADMIN_PASSCODE as string);

export type Peran = "admin" | "coba" | null;

export async function peran(): Promise<Peran> {
  const store = await cookies();
  if (sama(store.get(COOKIE)?.value, tokenAdmin())) return "admin";
  if (sama(store.get(COOKIE_COBA)?.value, tokenCoba())) return "coba";
  return null;
}

export const sudahMasuk = async () => (await peran()) === "admin";

/** Dipanggil di setiap halaman admin sebelum data apa pun dibaca. */
export async function wajibMasuk(): Promise<"admin" | "coba"> {
  const p = await peran();
  if (!p) redirect("/admin/masuk");
  return p;
}
