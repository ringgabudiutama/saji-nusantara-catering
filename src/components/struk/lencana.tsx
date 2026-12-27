import { cn } from "@/lib/utils";

const PESANAN: Record<string, [string, string]> = {
  MENUNGGU_BAYAR: ["Belum dibayar", "bg-amber-100 text-amber-900"],
  MENUNGGU_KONFIRMASI: ["Menunggu admin", "bg-sky-100 text-sky-900"],
  LUNAS: ["Lunas", "bg-emerald-100 text-emerald-900"],
  DIBATALKAN: ["Dibatalkan", "bg-stone-200 text-stone-700"],
};
const RESERVASI: Record<string, [string, string]> = {
  BARU: ["Menunggu admin", "bg-sky-100 text-sky-900"],
  DIKONFIRMASI: ["Dikonfirmasi", "bg-emerald-100 text-emerald-900"],
  SELESAI: ["Selesai", "bg-stone-200 text-stone-700"],
  DIBATALKAN: ["Dibatalkan", "bg-stone-200 text-stone-700"],
};

const Lencana = ({ isi }: { isi: [string, string] }) => <span className={cn("inline-block shrink-0 rounded-md px-2.5 py-1 text-xs font-bold", isi[1])}>{isi[0]}</span>;
export const LencanaPesanan = ({ status }: { status: string }) => <Lencana isi={PESANAN[status] ?? PESANAN.MENUNGGU_BAYAR} />;
export const LencanaReservasi = ({ status }: { status: string }) => <Lencana isi={RESERVASI[status] ?? RESERVASI.BARU} />;
