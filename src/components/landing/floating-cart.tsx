"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bike, Landmark, Minus, Plus, QrCode, ShoppingBag, Store, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { buatPesanan } from "@/app/actions";
import { useCart } from "./cart-context";
import { cn, rupiah } from "@/lib/utils";

type Langkah = "keranjang" | "checkout";

export default function FloatingCart({ ongkir }: { ongkir: number }) {
  const { items, total, count, ubahJumlah, hapus, kosongkan } = useCart();
  const router = useRouter();

  const [buka, setBuka] = useState(false);
  const [langkah, setLangkah] = useState<Langkah>("keranjang");
  const [metode, setMetode] = useState<"QRIS" | "TRANSFER">("QRIS");
  const [tipe, setTipe] = useState<"DINE_IN" | "DELIVERY">("DINE_IN");
  const [kirim, setKirim] = useState(false);

  const totalAkhir = total + (tipe === "DELIVERY" ? ongkir : 0);

  const tutup = () => {
    setBuka(false);
    setLangkah("keranjang");
  };

  async function checkout(form: FormData) {
    setKirim(true);

    const payload = {
      name: String(form.get("name") ?? ""),
      phone: String(form.get("phone") ?? ""),
      note: String(form.get("note") ?? ""),
      paymentMethod: metode,
      orderType: tipe,
      address: String(form.get("address") ?? ""),
      items: items.map((i) => ({ name: i.name, price: i.price, qty: i.qty })),
    };

    const hasil = await buatPesanan(payload);
    setKirim(false);

    if (!hasil.ok || !hasil.code) {
      toast.error(hasil.pesan);
      return;
    }

    toast.success("Pesanan dibuat! Lanjut ke pembayaran.");
    kosongkan();
    tutup();
    router.push(`/struk/${hasil.code}`);
  }

  if (count === 0 && !buka) return null;

  return (
    <>
      {count > 0 && (
        <button
          type="button"
          onClick={() => setBuka(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full bg-brand-600 py-3 pl-4 pr-5 text-white shadow-[0_14px_32px_-10px_rgba(193,18,31,0.6)] transition-transform hover:-translate-y-1"
        >
          <span className="relative">
            <ShoppingBag className="size-5" />
            <span className="absolute -right-2 -top-2 grid size-4.5 min-w-4.5 place-items-center rounded-full bg-white px-1 text-[10px] font-bold text-brand-600">
              {count}
            </span>
          </span>
          <span className="text-sm font-bold">{rupiah(total)}</span>
        </button>
      )}

      <AnimatePresence>
        {buka && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={tutup}
            className="fixed inset-0 z-[70] bg-ink-900/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="fixed right-0 top-0 flex h-svh w-full max-w-md flex-col bg-cream-50"
            >
              <div className="flex items-center justify-between border-b px-5 py-4">
                <div className="flex items-center gap-2.5">
                  {langkah === "checkout" && (
                    <button
                      type="button"
                      onClick={() => setLangkah("keranjang")}
                      aria-label="Kembali"
                      className="grid size-8 place-items-center rounded-full hover:bg-brand-50"
                    >
                      <ArrowLeft className="size-4" />
                    </button>
                  )}
                  <h2 className="text-lg font-bold">
                    {langkah === "keranjang" ? "Keranjang Pesanan" : "Data & Pembayaran"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={tutup}
                  aria-label="Tutup"
                  className="grid size-8 place-items-center rounded-full hover:bg-brand-50"
                >
                  <X className="size-4" />
                </button>
              </div>

              {langkah === "keranjang" ? (
                <>
                  <div className="flex-1 overflow-y-auto px-5 py-4">
                    {items.length === 0 ? (
                      <p className="mt-10 text-center text-sm text-ink-400">Keranjang masih kosong.</p>
                    ) : (
                      <div className="grid gap-3">
                        {items.map((it) => (
                          <div key={it.dishId} className="card flex gap-3 p-3">
                            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={it.image} alt={it.name} className="size-full object-cover" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-bold">{it.name}</p>
                              <p className="mt-0.5 text-xs text-ink-400">{rupiah(it.price)} / porsi</p>

                              <div className="mt-2 flex items-center justify-between">
                                <div className="flex items-center gap-1 rounded-full border">
                                  <button
                                    type="button"
                                    onClick={() => ubahJumlah(it.dishId, it.qty - 1)}
                                    aria-label="Kurangi"
                                    className="grid size-7 place-items-center rounded-full hover:bg-brand-50"
                                  >
                                    <Minus className="size-3" />
                                  </button>
                                  <span className="w-5 text-center text-xs font-bold">{it.qty}</span>
                                  <button
                                    type="button"
                                    onClick={() => ubahJumlah(it.dishId, it.qty + 1)}
                                    aria-label="Tambah"
                                    className="grid size-7 place-items-center rounded-full hover:bg-brand-50"
                                  >
                                    <Plus className="size-3" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => hapus(it.dishId)}
                                  aria-label={`Hapus ${it.name}`}
                                  className="grid size-7 place-items-center rounded-full text-ink-400 hover:bg-brand-50 hover:text-brand-600"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {items.length > 0 && (
                    <div className="border-t bg-white px-5 py-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-ink-600">Total</span>
                        <span className="font-[family-name:var(--font-display)] text-xl font-bold text-brand-600">
                          {rupiah(total)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLangkah("checkout")}
                        className="btn-primary mt-4 w-full justify-center"
                      >
                        Lanjut ke Pembayaran
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <form action={checkout} className="flex flex-1 flex-col overflow-y-auto px-5 py-4">
                  <div className="grid gap-4">
                    <div>
                      <span className="text-xs font-semibold">Cara ambil pesanan</span>
                      <div className="mt-1.5 grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setTipe("DINE_IN")}
                          className={cn(
                            "flex flex-col items-center gap-1.5 rounded-2xl border-2 py-3.5 text-xs font-semibold transition-colors",
                            tipe === "DINE_IN" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-transparent bg-white"
                          )}
                        >
                          <Store className="size-5" /> Makan di Tempat
                        </button>
                        <button
                          type="button"
                          onClick={() => setTipe("DELIVERY")}
                          className={cn(
                            "flex flex-col items-center gap-1.5 rounded-2xl border-2 py-3.5 text-xs font-semibold transition-colors",
                            tipe === "DELIVERY" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-transparent bg-white"
                          )}
                        >
                          <Bike className="size-5" /> Diantar
                        </button>
                      </div>
                    </div>

                    <label>
                      <span className="text-xs font-semibold">Nama</span>
                      <input name="name" required className="field mt-1.5" placeholder="Nama lengkap" />
                    </label>

                    <label>
                      <span className="text-xs font-semibold">Nomor HP</span>
                      <input name="phone" required className="field mt-1.5" placeholder="08…" />
                    </label>

                    {tipe === "DELIVERY" && (
                      <label>
                        <span className="text-xs font-semibold">Alamat Lengkap</span>
                        <textarea
                          name="address"
                          rows={2}
                          required
                          className="field mt-1.5"
                          placeholder="Nama jalan, nomor rumah, patokan"
                        />
                      </label>
                    )}

                    <label>
                      <span className="text-xs font-semibold">Catatan (opsional)</span>
                      <textarea name="note" rows={2} className="field mt-1.5" placeholder="Level pedas, tanpa bawang, dsb." />
                    </label>

                    <div>
                      <span className="text-xs font-semibold">Metode pembayaran</span>
                      <div className="mt-1.5 grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setMetode("QRIS")}
                          className={cn(
                            "flex flex-col items-center gap-1.5 rounded-2xl border-2 py-3.5 text-xs font-semibold transition-colors",
                            metode === "QRIS" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-transparent bg-white"
                          )}
                        >
                          <QrCode className="size-5" /> QRIS
                        </button>
                        <button
                          type="button"
                          onClick={() => setMetode("TRANSFER")}
                          className={cn(
                            "flex flex-col items-center gap-1.5 rounded-2xl border-2 py-3.5 text-xs font-semibold transition-colors",
                            metode === "TRANSFER" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-transparent bg-white"
                          )}
                        >
                          <Landmark className="size-5" /> Transfer Bank
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto border-t pt-4">
                    <div className="grid gap-1 text-sm">
                      <div className="flex items-center justify-between text-ink-400">
                        <span>Subtotal</span>
                        <span>{rupiah(total)}</span>
                      </div>
                      {tipe === "DELIVERY" && (
                        <div className="flex items-center justify-between text-ink-400">
                          <span>Ongkir (estimasi)</span>
                          <span>{rupiah(ongkir)}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="font-bold">Total tagihan</span>
                        <span className="font-[family-name:var(--font-display)] text-xl font-bold text-brand-600">
                          {rupiah(totalAkhir)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={kirim}
                      className="btn-primary mt-4 w-full justify-center disabled:opacity-60"
                    >
                      {kirim ? "Memproses…" : "Buat Pesanan"}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
