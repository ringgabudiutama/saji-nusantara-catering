"use client";

import { startTransition, useActionState } from "react";
import { cariPesanan } from "@/app/actions";

export default function CariPesanan() {
  const [state, action, pending] = useActionState(cariPesanan, null);
  return (
    <form onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); startTransition(() => action(d)); }} className="card grid gap-4 p-6 text-sm font-semibold">
      <p className="font-normal leading-relaxed text-ink-600">Pesan lewat perangkat lain? Masukkan kode di strukmu dan nomor HP yang dipakai waktu memesan.</p>
      <label>Kode pesanan<input name="code" required autoCapitalize="characters" placeholder="SN-XXXXXXXX" className="field mt-1.5 font-normal uppercase placeholder:normal-case" /></label>
      <label>Nomor HP<input name="phone" required inputMode="tel" placeholder="081234567890" className="field mt-1.5 font-normal" /></label>
      {state && !state.ok && <p role="alert" className="font-medium text-brand-600">{state.pesan}</p>}
      <button disabled={pending} className="btn-primary">{pending ? "Mencari…" : "Cari pesanan"}</button>
    </form>
  );
}
