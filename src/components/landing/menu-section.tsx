"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import { cn, rupiah } from "@/lib/utils";
import { useCart } from "./cart-context";

export type DishData = {
  id: string; name: string; description: string; price: number; image: string; isPopular: boolean;
  category: { id: string; name: string };
};
export type CategoryData = { id: string; name: string };

export default function MenuSection({ title, dishes, categories }: { title: string; dishes: DishData[]; categories: CategoryData[] }) {
  const [aktif, setAktif] = useState("semua");
  const [cari, setCari] = useState("");
  const [detail, setDetail] = useState<DishData | null>(null);
  const [qty, setQty] = useState(1);
  const { items, tambah, ubahJumlah, setBuka } = useCart();

  // Tombol "Lihat paket prasmanan" di bagian katering membuka kategori yang sesuai.
  useEffect(() => {
    const pilih = (e: Event) => {
      const c = categories.find((k) => k.name.toLowerCase() === String((e as CustomEvent).detail).toLowerCase());
      if (c) { setCari(""); setAktif(c.id); }
    };
    window.addEventListener("pilih-kategori", pilih);
    return () => window.removeEventListener("pilih-kategori", pilih);
  }, [categories]);

  useEffect(() => {
    if (!detail) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setDetail(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [detail]);

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return dishes.filter((d) => (aktif === "semua" || d.category.id === aktif) && (!q || `${d.name} ${d.description}`.toLowerCase().includes(q)));
  }, [dishes, aktif, cari]);

  const pesan = (d: DishData, n = 1) => {
    tambah({ dishId: d.id, name: d.name, price: d.price, image: d.image }, n);
    toast.success(`${n > 1 ? `${n} ` : ""}${d.name} masuk keranjang`, { action: { label: "Lihat", onClick: () => setBuka(true) } });
  };
  const bukaDetail = (d: DishData) => { setQty(1); setDetail(d); };

  return (
    <section id="menu" className="wrap py-20">
      <h2 className="text-center text-[clamp(1.9rem,4vw,2.75rem)]">{title}</h2>
      <p className="mt-2 text-center text-ink-400">Untuk makan di tempat, diantar, atau acara besar.</p>

      <div className="mt-8 flex flex-col items-center gap-4 lg:flex-row lg:justify-between">
        <div className="flex flex-wrap justify-center gap-2">
          {[{ id: "semua", name: "Semua" }, ...categories].map((c) => (
            <button key={c.id} type="button" onClick={() => setAktif(c.id)} aria-pressed={aktif === c.id}
              className={cn("rounded-full px-5 py-2.5 text-[15px] font-semibold transition-colors", aktif === c.id ? "bg-brand-600 text-white" : "bg-[#f6efee] hover:bg-brand-100")}>
              {c.name}
            </button>
          ))}
        </div>
        <label className="relative w-full max-w-sm lg:w-72">
          <span className="sr-only">Cari menu</span>
          <Search className="absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink-400" />
          <input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari menu, misalnya rawon" className="field !pl-11" />
        </label>
      </div>

      {tampil.length === 0 ? (
        <div className="mt-14 text-center">
          <p className="font-semibold">Menu itu belum ada.</p>
          <button type="button" className="btn-ghost mt-4" onClick={() => { setCari(""); setAktif("semua"); }}>Tampilkan semua menu</button>
        </div>
      ) : (
        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tampil.map((d) => {
            const n = items.find((i) => i.dishId === d.id)?.qty ?? 0;
            return (
              <article key={d.id} className="card flex flex-col overflow-hidden">
                <button type="button" onClick={() => bukaDetail(d)} className="group relative block aspect-[16/11] w-full overflow-hidden" aria-label={`Lihat ${d.name}`}>
                  <Image src={d.image} alt={d.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  {d.isPopular && <span className="absolute left-3 top-3 rounded-md bg-kunyit-400 px-2.5 py-1 text-xs font-bold text-brand-900">Favorit</span>}
                </button>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm font-semibold text-brand-600">{d.category.name}</p>
                  <h3 className="mt-1 text-lg font-bold tracking-tight">{d.name}</h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-400">{d.description}</p>
                  <div className="mt-auto pt-4"><div className="flex items-center justify-between gap-2 border-t pt-4">
                    <p className="text-xl font-extrabold tracking-tight text-brand-600">{rupiah(d.price)}</p>
                    {n === 0 ? (
                      <button type="button" onClick={() => pesan(d)} className="btn-kunyit !px-4 !py-2 !text-sm" aria-label={`Pesan ${d.name}`}><Plus className="size-4" /> Pesan</button>
                    ) : (
                      <Jumlah nilai={n} ubah={(v) => ubahJumlah(d.id, v)} nama={d.name} />
                    )}
                  </div></div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {detail && (
        <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-brand-900/70 p-4" role="dialog" aria-modal="true" aria-label={detail.name} onClick={() => setDetail(null)}>
          <div onClick={(e) => e.stopPropagation()} className="relative grid w-full max-w-3xl overflow-hidden rounded-3xl bg-white sm:grid-cols-2">
            <button type="button" autoFocus onClick={() => setDetail(null)} aria-label="Tutup" className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-white shadow-md"><X className="size-5" /></button>
            <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[380px]"><Image src={detail.image} alt={detail.name} fill sizes="(max-width: 640px) 100vw, 400px" className="object-cover" /></div>
            <div className="p-6 sm:p-8">
              <p className="text-sm font-semibold text-brand-600">{detail.category.name}</p>
              <h3 className="mt-1 text-2xl">{detail.name}</h3>
              <p className="mt-3 leading-relaxed text-ink-600">{detail.description}</p>
              <p className="mt-5 text-3xl font-extrabold tracking-tight text-brand-600">{rupiah(detail.price)}</p>
              <div className="mt-6 flex items-center gap-4"><Jumlah nilai={qty} ubah={(v) => setQty(Math.max(1, v))} nama={detail.name} /><span className="text-sm text-ink-400">porsi</span></div>
              <button type="button" onClick={() => { pesan(detail, qty); setDetail(null); }} className="btn-primary mt-6 w-full">Tambah, {rupiah(detail.price * qty)}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function Jumlah({ nilai, ubah, nama }: { nilai: number; ubah: (n: number) => void; nama: string }) {
  const tombol = "grid size-9 place-items-center rounded-lg hover:bg-brand-50";
  return (
    <div className="flex items-center rounded-lg border">
      <button type="button" className={tombol} onClick={() => ubah(nilai - 1)} aria-label={`Kurangi ${nama}`}><Minus className="size-4" /></button>
      <input inputMode="numeric" value={nilai} onChange={(e) => ubah(Number(e.target.value.replace(/\D/g, "")) || 1)} aria-label={`Jumlah ${nama}`} className="w-10 bg-transparent text-center text-sm font-bold outline-none" />
      <button type="button" className={tombol} onClick={() => ubah(nilai + 1)} aria-label={`Tambah ${nama}`}><Plus className="size-4" /></button>
    </div>
  );
}
