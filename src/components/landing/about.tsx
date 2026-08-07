"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Play } from "lucide-react";
import type { Settings } from "@/lib/settings";

/** Angka statistik ikut menghitung naik kalau isinya memang angka. */
function Statistik({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const angka = Number(value.replace(/[^\d]/g, ""));
  const suffix = value.replace(/[\d.]/g, "");
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView || !angka) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / 1400, 1);
      setN(Math.round(angka * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, angka]);

  return (
    <div ref={ref} className="border-l border-white/15 pl-5">
      <p className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-400">
        {angka ? `${n}${suffix}` : value}
      </p>
      <p className="mt-1 text-[11px] uppercase tracking-widest text-white/50">{label}</p>
    </div>
  );
}

export default function About({ s }: { s: Settings }) {
  return (
    <section id="tentang" className="wrap py-8 lg:py-12">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="grid overflow-hidden rounded-3xl lg:grid-cols-[0.9fr_1.1fr]"
        style={{ background: "var(--band)" }}
      >
        <div className="group relative min-h-64 lg:min-h-full">
          <Image
            src={s.about_image}
            alt="Suasana ruang makan"
            fill
            loading="lazy"
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-ink-900/25" />
          <button
            type="button"
            aria-label="Putar video suasana"
            className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 transition-transform hover:scale-110"
          >
            <Play className="ml-1 size-6 fill-brand-600 text-brand-600" />
          </button>
        </div>

        <div className="p-8 text-white sm:p-12">
          <p className="eyebrow !text-brand-400">{s.about_eyebrow}</p>
          <h2 className="mt-4 text-[clamp(1.5rem,3.2vw,2.25rem)] leading-snug text-white">{s.about_title}</h2>
          <p className="mt-5 text-sm leading-relaxed text-white/65">{s.about_body}</p>

          <p className="mt-6 font-[family-name:var(--font-display)] text-2xl italic text-brand-400">
            {s.about_tagline}
          </p>

          <div className="mt-9 grid grid-cols-3 gap-4">
            <Statistik value={s.stat1_value} label={s.stat1_label} />
            <Statistik value={s.stat2_value} label={s.stat2_label} />
            <Statistik value={s.stat3_value} label={s.stat3_label} />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
