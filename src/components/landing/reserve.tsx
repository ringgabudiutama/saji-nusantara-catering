"use client";

import { startTransition as startKirim, useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { buatReservasi } from "@/app/actions";
import { NOMOR_CONTOH } from "@/lib/const";
import { hariIniWib } from "@/lib/waktu";
import type { Settings } from "@/lib/settings";

export default function Reserve({ s }: { s: Settings }) {
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [state, action, pending] = useActionState(buatReservasi, null);
  const [min, setMin] = useState("");

  useEffect(() => setMin(hariIniWib()), []);

  useEffect(() => {
    if (!state) return;
    if (state.ok && state.id) router.push(`/reservasi/${state.id}`);
    else toast.error(state.pesan);
  }, [state, router]);

  useEffect(() => {
    const isi = (e: Event) => {
      for (const [k, v] of Object.entries((e as CustomEvent<Record<string, string>>).detail)) {
        const el = form.current?.elements.namedItem(k);
        if (el instanceof HTMLInputElement) el.value = v;
      }
      (form.current?.elements.namedItem("name") as HTMLInputElement | null)?.focus({ preventScroll: true });
    };
    window.addEventListener("isi-reservasi", isi);
    return () => window.removeEventListener("isi-reservasi", isi);
  }, []);

  // Isian tidak hilang kalau ada yang salah, jadi formulir dikirim sendiri, bukan lewat atribut action.
  const kirim = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startKirim(() => action(data));
  };

  return (
    <section id="reservasi" className="mt-20 bg-cream-100 py-20">
      <div className="wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <h2 className="text-[clamp(1.9rem,4vw,2.6rem)]">Reservasi meja</h2>
          <p className="mt-3 max-w-sm leading-relaxed text-ink-600">Isi formulirnya, lalu kamu dapat bukti reservasi yang statusnya bisa dicek kapan saja.</p>
          <ul className="mt-8 grid gap-5">
            <li className="flex gap-4"><Clock className="mt-0.5 size-5 text-brand-600" /><span><b className="block">{s.info_hours}</b><span className="text-ink-600">{s.info_hours_note}</span></span></li>
            <li className="flex gap-4"><MapPin className="mt-0.5 size-5 text-brand-600" /><span><b className="block">{s.info_address}</b><span className="text-ink-600">{s.info_address_note}</span></span></li>
            <li className="flex gap-4"><Phone className="mt-0.5 size-5 text-brand-600" /><a href={`tel:${s.info_phone.replace(/\s/g, "")}`} className="font-bold hover:text-brand-600">{s.info_phone}</a></li>
          </ul>
        </div>

        <form ref={form} onSubmit={kirim} className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-8">
          <label className="text-sm font-semibold">Nama<input name="name" required minLength={3} autoComplete="name" className="field mt-1.5 font-normal" placeholder="Nama lengkap" /></label>
          <label className="text-sm font-semibold">Nomor HP<input name="phone" required inputMode="tel" autoComplete="tel" className="field mt-1.5 font-normal" placeholder="081234567890" /></label>
          <label className="text-sm font-semibold">Tanggal<input name="date" type="date" min={min} required className="field mt-1.5 font-normal" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm font-semibold">Jam<input name="time" type="time" min="09:00" max="21:00" defaultValue="19:00" required className="field mt-1.5 font-normal" /></label>
            <label className="text-sm font-semibold">Jumlah orang<input name="guests" type="number" min={1} max={100} defaultValue={2} required className="field mt-1.5 font-normal" /></label>
          </div>
          <label className="text-sm font-semibold sm:col-span-2">Permintaan khusus<textarea name="note" rows={3} maxLength={300} className="field mt-1.5 font-normal" placeholder="Meja dekat jendela, kursi bayi, alergi tertentu" /></label>
          <button disabled={pending} className="btn-primary !py-3.5 sm:col-span-2">{pending ? "Mengirim…" : "Kirim reservasi"}</button>
          {s.info_whatsapp !== NOMOR_CONTOH && (
            <a href={`https://wa.me/${s.info_whatsapp}`} target="_blank" rel="noreferrer" className="btn-ghost sm:col-span-2"><MessageCircle className="size-4" /> Tanya lewat WhatsApp</a>
          )}
        </form>
      </div>
    </section>
  );
}
