"use client";

import Image from "next/image";
import { useActionState, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { hapusKategori, hapusMenu, simpanKategori, simpanMenu } from "@/app/actions";
import { cn, rupiah } from "@/lib/utils";
import ImageUpload from "./image-upload";

export type DishRow = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  rating: number;
  ratingCount: number;
  isPopular: boolean;
  isAvailable: boolean;
  order: number;
  categoryId: string;
  category: { name: string };
};

export type CatRow = { id: string; name: string; _count: { dishes: number } };

export default function MenuManager({ dishes, categories }: { dishes: DishRow[]; categories: CatRow[] }) {
  const [edit, setEdit] = useState<DishRow | null>(null);
  const [buka, setBuka] = useState(false);

  const [state, action, pending] = useActionState(simpanMenu, null);
  const [catState, catAction, catPending] = useActionState(simpanKategori, null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(state.pesan);
      setBuka(false);
      setEdit(null);
    } else toast.error(state.pesan);
  }, [state]);

  useEffect(() => {
    if (!catState) return;
    catState.ok ? toast.success(catState.pesan) : toast.error(catState.pesan);
  }, [catState]);

  const bukaForm = (d: DishRow | null) => {
    setEdit(d);
    setBuka(true);
  };

  if (categories.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-ink-600">Buat kategori dulu sebelum menambah menu.</p>
        <form action={catAction} className="mx-auto mt-5 flex max-w-sm gap-2">
          <input name="name" required placeholder="Nama kategori" className="field" />
          <button type="submit" disabled={catPending} className="btn-primary shrink-0">Tambah</button>
        </form>
      </div>
    );
  }

  return (
    <>
      {/* Kategori */}
      <section className="card mb-6 p-5">
        <h2 className="text-base font-bold">Kategori</h2>
        <p className="mt-1 text-xs text-ink-400">Kategori muncul sebagai tombol filter di landing page.</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium">
              {c.name}
              <span className="text-ink-400">{c._count.dishes}</span>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Hapus kategori "${c.name}" beserta ${c._count.dishes} menu di dalamnya?`)) {
                    hapusKategori(c.id);
                    toast.success("Kategori dihapus");
                  }
                }}
                aria-label={`Hapus ${c.name}`}
                className="text-ink-400 hover:text-brand-600"
              >
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>

        <form action={catAction} className="mt-4 flex max-w-sm gap-2">
          <input name="name" required placeholder="Kategori baru" className="field" />
          <button type="submit" disabled={catPending} className="btn-ghost shrink-0 !py-2.5">
            <Plus className="size-4" /> Tambah
          </button>
        </form>
      </section>

      {/* Daftar menu */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-ink-600">{dishes.length} menu terdaftar</p>
        <button type="button" onClick={() => bukaForm(null)} className="btn-primary">
          <Plus className="size-4" /> Menu baru
        </button>
      </div>

      <div className="grid gap-3">
        {dishes.map((d) => (
          <article key={d.id} className="card flex flex-wrap items-center gap-4 p-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl">
              <Image src={d.image} alt={d.name} fill sizes="64px" className="object-cover" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-semibold">{d.name}</p>
              <p className="mt-0.5 truncate text-xs text-ink-400">{d.description}</p>
              <p className="mt-1 text-xs">
                <span className="font-semibold text-brand-600">{rupiah(d.price)}</span>
                <span className="mx-2 text-ink-400">·</span>
                <span className="text-ink-400">{d.category.name}</span>
                {d.isPopular && <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">FAVORIT</span>}
                {!d.isAvailable && <span className="ml-2 rounded-full bg-ink-900/5 px-2 py-0.5 text-[10px] font-bold text-ink-400">DISEMBUNYIKAN</span>}
              </p>
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={() => bukaForm(d)} aria-label={`Ubah ${d.name}`} className="grid size-9 place-items-center rounded-full border hover:border-brand-600">
                <Pencil className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Hapus menu "${d.name}"?`)) {
                    hapusMenu(d.id);
                    toast.success("Menu dihapus");
                  }
                }}
                aria-label={`Hapus ${d.name}`}
                className="grid size-9 place-items-center rounded-full border text-brand-600 hover:border-brand-600"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Form tambah / ubah */}
      {buka && (
        <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-ink-900/60 p-4 backdrop-blur-sm">
          <form action={action} className="my-8 w-full max-w-xl rounded-3xl bg-white p-7">
            <div className="flex items-start justify-between">
              <h2 className="text-xl">{edit ? "Ubah menu" : "Menu baru"}</h2>
              <button type="button" onClick={() => setBuka(false)} aria-label="Tutup" className="grid size-9 place-items-center rounded-full border">
                <X className="size-4" />
              </button>
            </div>

            {edit && <input type="hidden" name="id" value={edit.id} />}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="text-xs font-semibold">Nama menu</span>
                <input name="name" required defaultValue={edit?.name} className="field mt-1.5" />
              </label>

              <label className="sm:col-span-2">
                <span className="text-xs font-semibold">Deskripsi</span>
                <textarea name="description" rows={3} required defaultValue={edit?.description} className="field mt-1.5" />
              </label>

              <label>
                <span className="text-xs font-semibold">Harga (rupiah)</span>
                <input name="price" type="number" min={1000} required defaultValue={edit?.price ?? 25000} className="field mt-1.5" />
              </label>

              <label>
                <span className="text-xs font-semibold">Kategori</span>
                <select name="categoryId" required defaultValue={edit?.categoryId} className="field mt-1.5">
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>

              <div className="sm:col-span-2">
                <ImageUpload name="imageFile" currentValue={edit?.image} label="Foto menu" />
                <input type="hidden" name="currentImage" value={edit?.image ?? ""} />
              </div>

              <label>
                <span className="text-xs font-semibold">Rating (1–5)</span>
                <input name="rating" type="number" step="0.1" min={1} max={5} defaultValue={edit?.rating ?? 5} className="field mt-1.5" />
              </label>

              <label>
                <span className="text-xs font-semibold">Jumlah ulasan</span>
                <input name="ratingCount" type="number" min={0} defaultValue={edit?.ratingCount ?? 0} className="field mt-1.5" />
              </label>

              <label>
                <span className="text-xs font-semibold">Urutan tampil</span>
                <input name="order" type="number" defaultValue={edit?.order ?? 0} className="field mt-1.5" />
              </label>

              <div className="flex flex-col justify-center gap-2.5">
                <label className="flex items-center gap-2.5 text-sm">
                  <input type="checkbox" name="isPopular" defaultChecked={edit?.isPopular} className="accent-[var(--color-brand-600)]" />
                  Tandai favorit
                </label>
                <label className="flex items-center gap-2.5 text-sm">
                  <input type="checkbox" name="isAvailable" defaultChecked={edit?.isAvailable ?? true} className="accent-[var(--color-brand-600)]" />
                  Tampilkan di situs
                </label>
              </div>
            </div>

            <div className="mt-7 flex gap-3">
              <button type="button" onClick={() => setBuka(false)} className="btn-ghost flex-1 justify-center">
                Batal
              </button>
              <button type="submit" disabled={pending} className={cn("btn-primary flex-1 justify-center", pending && "opacity-60")}>
                {pending ? "Menyimpan…" : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
