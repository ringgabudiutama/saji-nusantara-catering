import Image from "next/image";
import { fotoDepan } from "@/lib/foto";
import type { Settings } from "@/lib/settings";
import BarReservasi from "./bar-reservasi";

export default function Hero({ s }: { s: Settings }) {
  return (
    <>
      <section id="beranda" className="relative isolate h-[690px] overflow-hidden bg-brand-900 text-white sm:h-[760px]">
        <div className="absolute inset-x-0 bottom-0 -z-20 h-[62%] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-full lg:w-[74%]">
          <Image src={fotoDepan(s.hero_image)} alt="Juru masak Saji Nusantara di dapur" fill priority sizes="(max-width: 1024px) 100vw, 74vw" className="object-cover object-[46%_30%] lg:object-[50%_22%]" />
        </div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#4a030c_0_38%,#5c0410b3_49%,#7a081226_66%,#2a050899)] lg:bg-[linear-gradient(0deg,#2a050880,transparent_30%),linear-gradient(90deg,#4a030c_0_27%,#5c0410d9_38%,#7a081259_50%,transparent_64%)]" />

        <div className="wrap pt-[104px] sm:pt-[150px] lg:pt-[190px]">
          <h1 className="max-w-[640px] text-[clamp(2.6rem,6.4vw,4.1rem)] leading-[1.03]">
            <span className="block text-kunyit-400">{s.hero_title_top}</span>
            {s.hero_title_accent}
          </h1>
          <p className="mt-4 max-w-[440px] leading-relaxed text-[#ffe3e2] sm:mt-6 sm:text-lg">{s.hero_subtitle}</p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <a href="#menu" className="btn-kunyit">Lihat menu</a>
            <a href="#katering" className="btn-garis">Katering acara</a>
          </div>
        </div>
      </section>
      <BarReservasi />
    </>
  );
}
