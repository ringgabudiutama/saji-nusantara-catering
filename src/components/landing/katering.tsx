"use client";

import Image from "next/image";
import { rupiah } from "@/lib/utils";

export default function Katering({ gratisMin, mulai }: { gratisMin: number; mulai: number | null }) {
  const lihat = () => {
    window.dispatchEvent(new CustomEvent("pilih-kategori", { detail: "Prasmanan" }));
    document.getElementById("menu")?.scrollIntoView();
  };
  return (
    <section id="katering" className="wrap">
      <div className="grid overflow-hidden rounded-[28px] bg-[#a50d18] text-white lg:min-h-[420px] lg:grid-cols-2">
        <div className="relative min-h-60">
          <Image src="/foto/prasmanan-melati.jpg" alt="Hidangan prasmanan di atas daun pisang" fill sizes="(max-width: 1024px) 100vw, 600px" className="object-cover" />
        </div>
        <div className="relative p-8 sm:p-12 lg:self-center">
          <span aria-hidden className="absolute -left-14 top-1/2 hidden h-[480px] w-28 -translate-y-1/2 rounded-[50%] bg-[#a50d18] lg:block" />
          <div className="relative">
            <h2 className="text-[clamp(1.8rem,3.4vw,2.6rem)]">Punya acara? Serahkan dapurnya ke kami</h2>
            <p className="mt-4 max-w-md leading-relaxed text-[#ffdedb]">
              Pilih paket prasmanan, isi jumlah tamunya, totalnya langsung terhitung.{gratisMin > 0 && ` Gratis antar mulai belanja ${rupiah(gratisMin)}.`}
            </p>
            {mulai && <p className="mt-4 font-semibold">Mulai {rupiah(mulai)} per orang</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={lihat} className="btn-kunyit">Lihat paket prasmanan</button>
              <a href="#reservasi" className="btn-garis">Makan di tempat</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
