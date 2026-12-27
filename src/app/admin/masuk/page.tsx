"use client";

import Link from "next/link";
import { useActionState } from "react";
import { masukAdmin, masukCoba } from "@/app/actions";
import Logo from "@/components/logo";

export default function MasukPage() {
  const [state, action, pending] = useActionState(masukAdmin, null);

  return (
    <div className="grid min-h-svh place-items-center bg-cream-100 px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 flex justify-center"><Logo nama="Saji Nusantara" className="h-14" /></Link>

        <form action={masukCoba} className="card p-7">
          <h1 className="text-2xl">Coba halaman admin</h1>
          <p className="mt-2 leading-relaxed text-ink-600">Lihat cara pemilik mengurus pesanan, reservasi, menu, dan laporan. Isinya data contoh, tanpa perlu kode.</p>
          <button className="btn-kunyit mt-5 w-full !py-3.5">Coba sebagai admin</button>
        </form>

        <form action={action} className="card mt-4 p-7">
          <h2 className="text-lg">Masuk sebagai pemilik</h2>
          <label className="mt-4 block text-sm font-semibold">Kode akses<input name="passcode" type="password" required autoComplete="current-password" className="field mt-1.5 font-normal" /></label>
          {state && !state.ok && <p role="alert" className="mt-3 text-sm font-medium text-brand-600">{state.pesan}</p>}
          <button type="submit" disabled={pending} className="btn-primary mt-5 w-full">{pending ? "Memeriksa…" : "Masuk"}</button>
        </form>
      </div>
    </div>
  );
}
