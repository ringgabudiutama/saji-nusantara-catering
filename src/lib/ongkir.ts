import type { Settings } from "./settings";
import { REKENING_CONTOH } from "./const";

export const batasGratis = (s: Settings) => Number(s.payment_gratis_min || 0);

export function hitungOngkir(subtotal: number, s: Settings) {
  const batas = batasGratis(s);
  return batas > 0 && subtotal >= batas ? 0 : Number(s.payment_ongkir || 0);
}

/** True selama pemilik belum mengisi QRIS dan rekening aslinya. */
export const pembayaranContoh = (s: Settings) => !s.payment_qris_image && s.payment_account_number === REKENING_CONTOH;
