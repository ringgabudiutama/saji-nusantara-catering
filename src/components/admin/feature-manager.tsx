"use client";

import { useActionState, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { hapusFitur, simpanFitur } from "@/app/actions";
import { NAMA_IKON, ikonAtau } from "@/lib/icons";

export type FeatureRow = { id: string; icon: string; title: string; description: string; order: number };

export default function FeatureManager({ items }: { items: FeatureRow[] }) {
  const [edit, setEdit] = useState<FeatureRow | null>(null);
  const [buka, setBuka] = useState(false);
  const [state, action, pending] = useActionState(simpanFitur, null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(state.pesan);
      setBuka(false);
      setEdit(null);
    } else toast.error(state.pesan);
  }, [state]);

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-ink-600">{items.length} dari 4 kartu tampil di situs</p>
        <button type="button" onClick={() => { setEdit(null); setBuka(true); }} className="btn-primary">
          <Plus className="size-4" /> Kartu baru
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((f) => {
          const Icon = ikonAtau(f.icon);
          return (
            <article key={f.id} className="card flex gap-4 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-50">
                <Icon className="size-5 text-brand-600" />
              </span>

              <div className="min-w-0 flex-1">
                <p className="font-semibold">{f.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-400">{f.description}</p>
              </div>

              <div className="flex flex-col gap-2">
                <button type="button" onClick={() => { setEdit(f); setBuka(true); }} aria-label="Ubah" className="grid size-8 place-items-center rounded-full border hover:border-brand-600">
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => { if (confirm("Hapus kartu ini?")) { hapusFitur(f.id).then((h) => (h.ok ? toast.success : toast.error)(h.pesan)); } }}
                  aria-label="Hapus"
                  className="grid size-8 place-items-center rounded-full border text-brand-600 hover:border-brand-600"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {buka && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink-900/60 p-4 backdrop-blur-sm">
          <form action={action} className="w-full max-w-md rounded-3xl bg-white p-7">
            <div className="flex items-start justify-between">
              <h2 className="text-xl">{edit ? "Ubah kartu" : "Kartu baru"}</h2>
              <button type="button" onClick={() => setBuka(false)} aria-label="Tutup" className="grid size-9 place-items-center rounded-full border">
                <X className="size-4" />
              </button>
            </div>

            {edit && <input type="hidden" name="id" value={edit.id} />}

            <div className="mt-6 grid gap-4">
              <label>
                <span className="text-xs font-semibold">Judul</span>
                <input name="title" required defaultValue={edit?.title} className="field mt-1.5" />
              </label>

              <label>
                <span className="text-xs font-semibold">Keterangan</span>
                <textarea name="description" rows={3} required defaultValue={edit?.description} className="field mt-1.5" />
              </label>

              <label>
                <span className="text-xs font-semibold">Ikon</span>
                <select name="icon" defaultValue={edit?.icon ?? "leaf"} className="field mt-1.5">
                  {Object.entries(NAMA_IKON).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-xs font-semibold">Urutan</span>
                <input name="order" type="number" defaultValue={edit?.order ?? 0} className="field mt-1.5" />
              </label>
            </div>

            <div className="mt-7 flex gap-3">
              <button type="button" onClick={() => setBuka(false)} className="btn-ghost flex-1 justify-center">Batal</button>
              <button type="submit" disabled={pending} className="btn-primary flex-1 justify-center disabled:opacity-60">
                {pending ? "Menyimpan…" : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
