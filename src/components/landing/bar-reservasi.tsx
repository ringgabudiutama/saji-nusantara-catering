"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, Users, Utensils } from "lucide-react";
import { hariIniWib } from "@/lib/waktu";

/** Isian singkat di bawah foto. Nilainya dibawa ke formulir reservasi. */
export default function BarReservasi() {
  const [min, setMin] = useState("");
  useEffect(() => setMin(hariIniWib()), []);

  const kirim = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("isi-reservasi", { detail: Object.fromEntries(new FormData(e.currentTarget)) }));
    document.getElementById("reservasi")?.scrollIntoView();
  };

  const kotak = "flex items-center gap-3 px-3 py-2 sm:px-5 lg:border-r";
  const isian = "block w-full bg-transparent text-[15px] text-ink-600 outline-none";
  const ikon = "size-6 shrink-0 text-brand-600";

  return (
    <div className="relative z-10 -mt-14">
      <div className="wrap">
        <form onSubmit={kirim} className="grid grid-cols-2 items-center gap-y-2 rounded-2xl bg-white p-3 shadow-[var(--shadow-lift)] sm:p-4 lg:grid-cols-[1fr_1fr_1fr_auto]">
          <label className={kotak}><CalendarDays className={ikon} /><span className="min-w-0 flex-1"><b className="text-sm">Tanggal</b><input name="date" type="date" min={min} key={min} defaultValue={min} required className={isian} /></span></label>
          <label className={kotak}><Clock className={ikon} /><span className="min-w-0 flex-1"><b className="text-sm">Jam</b><input name="time" type="time" min="09:00" max="21:00" defaultValue="19:00" required className={isian} /></span></label>
          <label className={`${kotak} col-span-2 lg:col-span-1 lg:border-r-0`}><Users className={ikon} /><span className="min-w-0 flex-1"><b className="text-sm">Jumlah orang</b><input name="guests" type="number" min={1} max={100} defaultValue={2} required className={isian} /></span></label>
          <button className="btn-primary col-span-2 !py-4 lg:col-span-1"><Utensils className="size-5" /> Reservasi meja</button>
        </form>
      </div>
    </div>
  );
}
