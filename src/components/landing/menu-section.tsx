"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Plus, ShoppingBag, Star, X } from "lucide-react";
import { toast } from "sonner";
import { cn, rupiah } from "@/lib/utils";
import SectionTitle from "./section-title";
import { useCart } from "./cart-context";

export type DishData = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  rating: number;
  ratingCount: number;
  isPopular: boolean;
  category: { id: string; name: string };
};

export type CategoryData = { id: string; name: string };

export default function MenuSection({
  eyebrow,
  title,
  dishes,
  categories,
}: {
  eyebrow: string;
  title: string;
  dishes: DishData[];
  categories: CategoryData[];
}) {
  const [aktif, setAktif] = useState("semua");
  const [suka, setSuka] = useState<string[]>([]);
  const [detail, setDetail] = useState<DishData | null>(null);
  const { tambah } = useCart();

  const tampil = useMemo(
    () => (aktif === "semua" ? dishes : dishes.filter((d) => d.category.id === aktif)),
    [dishes, aktif]
  );

  const toggleSuka = (id: string, nama: string) => {
    setSuka((prev) => {
      const ada = prev.includes(id);
      toast.success(ada ? `${nama} dihapus dari favorit` : `${nama} disimpan ke favorit`);
      return ada ? prev.filter((p) => p !== id) : [...prev, id];
    });
  };

  const tambahKeKeranjang = (d: DishData) => {
    tambah({ dishId: d.id, name: d.name, price: d.price, image: d.image });
    toast.success(`${d.name} ditambahkan ke keranjang`);
  };

  return (
    <section id="menu" className="wrap py-20 lg:py-28">
      <SectionTitle eyebrow={eyebrow} title={title} />

      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {[{ id: "semua", name: "Semua" }, ...categories].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setAktif(c.id)}
            aria-pressed={aktif === c.id}
            className={cn(
              "rounded-full border px-5 py-2.5 text-sm font-medium transition-all",
              aktif === c.id
                ? "border-brand-600 bg-brand-600 text-white shadow-[0_8px_18px_-8px_rgba(193,18,31,0.7)]"
                : "bg-white/70 hover:border-brand-600"
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      {tampil.length === 0 ? (
        <p className="mt-14 text-center text-sm text-ink-400">
          Belum ada menu di kategori ini. Tambahkan lewat halaman admin.
        </p>
      ) : (
        <motion.div layout className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {tampil.map((d, i) => (
              <motion.article
                key={d.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, delay: Math.min(i * 0.05, 0.25) }}
                className="card card-hover group relative overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setDetail(d)}
                  className="relative block aspect-[4/3] w-full overflow-hidden"
                  aria-label={`Lihat detail ${d.name}`}
                >
                  <Image
                    src={d.image}
                    alt={d.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {d.isPopular && (
                    <span className="absolute left-3 top-3 rounded-full bg-brand-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                      Favorit
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleSuka(d.id, d.name)}
                  aria-pressed={suka.includes(d.id)}
                  aria-label={`Simpan ${d.name}`}
                  className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/90 shadow-sm transition-transform hover:scale-110"
                >
                  <Heart className={cn("size-4", suka.includes(d.id) ? "fill-brand-600 text-brand-600" : "text-ink-400")} />
                </button>

                <div className="p-5">
                  <h3 className="text-base font-bold">{d.name}</h3>

                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, k) => (
                        <Star
                          key={k}
                          className={cn("size-3", k < Math.round(d.rating) ? "fill-brand-600 text-brand-600" : "text-ink-400/30")}
                        />
                      ))}
                    </span>
                    <span className="text-xs text-ink-400">({d.ratingCount})</span>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <p className="font-[family-name:var(--font-display)] text-xl font-bold text-brand-600">
                      {rupiah(d.price)}
                    </p>
                    <button
                      type="button"
                      onClick={() => tambahKeKeranjang(d)}
                      aria-label={`Tambah ${d.name} ke keranjang`}
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-600 text-white transition-transform hover:scale-110 active:scale-95"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AnimatePresence>
        {detail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetail(null)}
            className="fixed inset-0 z-[60] grid place-items-center bg-ink-900/60 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={detail.name}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="grid w-full max-w-2xl overflow-hidden rounded-3xl bg-white sm:grid-cols-2"
            >
              <div className="relative aspect-square">
                <Image src={detail.image} alt={detail.name} fill sizes="50vw" className="object-cover" />
              </div>

              <div className="relative p-7">
                <button
                  type="button"
                  onClick={() => setDetail(null)}
                  aria-label="Tutup"
                  className="absolute right-5 top-5 grid size-9 place-items-center rounded-full border"
                >
                  <X className="size-4" />
                </button>

                <p className="eyebrow">{detail.category.name}</p>
                <h3 className="mt-2 pr-10 text-2xl">{detail.name}</h3>
                <p className="mt-4 text-sm leading-relaxed text-ink-600">{detail.description}</p>

                <p className="mt-6 font-[family-name:var(--font-display)] text-3xl font-bold text-brand-600">
                  {rupiah(detail.price)}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    tambahKeKeranjang(detail);
                    setDetail(null);
                  }}
                  className="btn-primary mt-7 w-full justify-center"
                >
                  <ShoppingBag className="size-4" /> Tambah ke Keranjang
                </button>

                <a
                  href="#reservasi"
                  onClick={() => setDetail(null)}
                  className="mt-3 block text-center text-xs font-semibold text-ink-400 hover:text-brand-600"
                >
                  atau reservasi meja dulu →
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
