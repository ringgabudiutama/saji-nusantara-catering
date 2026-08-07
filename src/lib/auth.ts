import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { COOKIE } from "./const";

export { COOKIE };

const secret = () => process.env.ADMIN_SECRET ?? "secret-bawaan-ganti-di-env";

export const tokenAdmin = () => createHmac("sha256", secret()).update("admin").digest("hex");

export function cekPasscode(input: string) {
  const asli = Buffer.from(process.env.ADMIN_PASSCODE ?? "admin123");
  const coba = Buffer.from(input);
  return asli.length === coba.length && timingSafeEqual(asli, coba);
}

export async function sudahMasuk() {
  const store = await cookies();
  return store.get(COOKIE)?.value === tokenAdmin();
}
