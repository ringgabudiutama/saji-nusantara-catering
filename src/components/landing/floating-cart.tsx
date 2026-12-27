"use client";

import Image from "next/image";
import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bike, Landmark, QrCode, ShoppingBag, Store, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { buatPesanan } from "@/app/actions";
import { cn, rupiah } from "@/lib/utils";
import { useCart } from "./cart-context";
import { Jumlah } from "./menu-section";

export default function FloatingCart({ ongkir, gratisMin }: { ongkir: number; gratisMin: number }) {
  const { items, total, count, buka, setBuka, ubahJumlah, hapus, kosongkan } = useCart();
  const router = useRouter();
  const [bayar, setBayar] = useState(false);
  const [metode, setMetode] = useState<"QRIS" | "TRANSFER">("QRIS");
  const [tipe, setTipe] = useState<"DINE_IN" | "DELIVERY">("DINE_IN");
  const [kirim, setKirim] = useState(false);

  const gratis = gratisMin > 0 && total >= gratisMin;
  const biayaAntar = tipe === "DELIVERY" && !gratis ? ongkir : 0;
  const tutup = () => { setBuka(false); setBayar(false); };

  useEffect(() => {
    if (!buka) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setBuka(false); setBayar(false); } };
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [buka, setBuka]);

  const checkout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setKirim(true);
    try {
      const hasil = await buatPesanan({
        name: String(f.get("name") ?? ""), phone: String(f.get("phone") ?? ""), note: String(f.get("note") ?? ""),
        address: String(f.get("address") ?? ""), paymentMethod: metode, orderType: tipe,
        items: items.map((i) => ({ dishId: i.dishId, qty: i.qty })),
      });
      if (!hasil.ok || !hasil.code) return void toast.error(hasil.pesan);
      const tujuan = `/struk/${hasil.code}`;
      kosongkan();
      tutup();
      startTransition(() => router.push(tujuan));
    } catch {
      toast.error("Pesanan belum terkirim. Cek internetmu, lalu coba lagi.");
    } finally {
      setKirim(false);
    }
  };

  const Pilihan = ({ aktif, pilih, Ikon, teks }: { aktif: boolean; pilih: () => void; Ikon: typeof Store; teks: string }) => (
    <button type="button" onClick={pilih} aria-pressed={aktif} className={cn("flex items-center justify-center gap-2 rounded-xl border-2 px-2 py-3.5 text-sm font-semibold", aktif ? "border-brand-600 bg-brand-50 text-brand-700" : "bg-white")}>
      <Ikon className="size-5" /> {teks}
    </button>
  );

  return (
    <>
      {count > 0 && !buka && (
        <button type="button" onClick={() => setBuka(true)} className="btn-primary fixed inset-x-4 bottom-4 z-40 justify-between shadow-[var(--shadow-lift)] sm:inset-x-auto sm:right-6 sm:gap-6">
          <span className="flex items-center gap-2.5"><ShoppingBag className="size-5" /> {count} barang</span>
          <span>{rupiah(total)}</span>
        </button>
      )}

      {buka && (
        <div className="fixed inset-0 z-[70] bg-brand-900/60" onClick={tutup}>
          <aside role="dialog" aria-modal="true" aria-label="Keranjang" onClick={(e) => e.stopPropagation()} className="ml-auto flex h-dvh w-full max-w-md flex-col bg-white">
            <div className="flex items-center gap-2 border-b px-5 py-4">
              {bayar && <button type="button" onClick={() => setBayar(false)} aria-label="Kembali ke keranjang" className="-ml-2 grid size-10 place-items-center rounded-lg hover:bg-brand-50"><ArrowLeft className="size-5" /></button>}
              <h2 className="flex-1 text-xl">{bayar ? "Data dan pembayaran" : "Keranjang"}</h2>
              <button type="button" autoFocus onClick={tutup} aria-label="Tutup" className="grid size-10 place-items-center rounded-lg hover:bg-brand-50"><X className="size-5" /></button>
            </div>

            {items.length === 0 ? (
              <div className="m-auto p-8 text-center">
                <ShoppingBag className="mx-auto size-10 text-brand-200" />
                <p className="mt-4 font-semibold">Keranjangmu masih kosong</p>
                <button type="button" className="btn-primary mt-5" onClick={() => { tutup(); document.getElementById("menu")?.scrollIntoView(); }}>Lihat menu</button>
              </div>
            ) : !bayar ? (
              <>
                <ul className="flex-1 divide-y overflow-y-auto px-5">
                  {items.map((it) => (
                    <li key={it.dishId} className="flex gap-4 py-4">
                      <span className="relative size-20 shrink-0 overflow-hidden rounded-xl"><Image src={it.image} alt="" fill sizes="80px" className="object-cover" /></span>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold leading-snug">{it.name}</p>
                        <p className="mt-0.5 text-sm text-ink-400">{rupiah(it.price)}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <Jumlah nilai={it.qty} ubah={(n) => ubahJumlah(it.dishId, n)} nama={it.name} />
                          <button type="button" onClick={() => hapus(it.dishId)} aria-label={`Hapus ${it.name}`} className="grid size-9 place-items-center rounded-lg text-ink-400 hover:bg-brand-50 hover:text-brand-600"><Trash2 className="size-4" /></button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="border-t p-5">
                  {gratisMin > 0 && <p className="mb-3 rounded-lg bg-cream-100 px-3 py-2 text-sm">{gratis ? "Belanjamu sudah dapat gratis antar." : `Tambah ${rupiah(gratisMin - total)} lagi untuk gratis antar.`}</p>}
                  <p className="flex items-center justify-between"><span>Total</span><b className="text-2xl font-extrabold tracking-tight text-brand-600">{rupiah(total)}</b></p>
                  <button type="button" onClick={() => setBayar(true)} className="btn-primary mt-4 w-full !py-3.5">Lanjut ke pembayaran</button>
                </div>
              </>
            ) : (
              <form onSubmit={checkout} className="flex min-h-0 flex-1 flex-col">
                <div className="grid flex-1 content-start gap-4 overflow-y-auto p-5 text-sm font-semibold">
                  <div>Cara ambil<div className="mt-1.5 grid grid-cols-2 gap-3">
                    <Pilihan aktif={tipe === "DINE_IN"} pilih={() => setTipe("DINE_IN")} Ikon={Store} teks="Makan di tempat" />
                    <Pilihan aktif={tipe === "DELIVERY"} pilih={() => setTipe("DELIVERY")} Ikon={Bike} teks="Diantar" /></div></div>
                  <label>Nama<input name="name" required minLength={3} autoComplete="name" className="field mt-1.5 font-normal" placeholder="Nama lengkap" /></label>
                  <label>Nomor HP<input name="phone" required inputMode="tel" autoComplete="tel" className="field mt-1.5 font-normal" placeholder="081234567890" /></label>
                  {tipe === "DELIVERY" && <label>Alamat lengkap<textarea name="address" rows={2} required minLength={8} maxLength={300} autoComplete="street-address" className="field mt-1.5 font-normal" placeholder="Nama jalan, nomor rumah, patokan" /></label>}
                  <label>Catatan<textarea name="note" rows={2} maxLength={300} className="field mt-1.5 font-normal" placeholder="Boleh dikosongkan" /></label>
                  <div>Bayar pakai<div className="mt-1.5 grid grid-cols-2 gap-3">
                    <Pilihan aktif={metode === "QRIS"} pilih={() => setMetode("QRIS")} Ikon={QrCode} teks="QRIS" />
                    <Pilihan aktif={metode === "TRANSFER"} pilih={() => setMetode("TRANSFER")} Ikon={Landmark} teks="Transfer bank" /></div></div>
                </div>
                <div className="border-t p-5 text-[15px]">
                  <p className="flex justify-between text-ink-600"><span>Subtotal</span><span>{rupiah(total)}</span></p>
                  {tipe === "DELIVERY" && <p className="mt-1 flex justify-between text-ink-600"><span>Ongkir</span><span>{biayaAntar ? rupiah(biayaAntar) : "Gratis"}</span></p>}
                  <p className="mt-2 flex items-center justify-between"><b>Total</b><b className="text-2xl font-extrabold tracking-tight text-brand-600">{rupiah(total + biayaAntar)}</b></p>
                  <button disabled={kirim} className="btn-primary mt-4 w-full !py-3.5">{kirim ? "Membuat pesanan…" : "Buat pesanan"}</button>
                </div>
              </form>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
