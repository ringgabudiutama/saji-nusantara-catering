"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, Star } from "lucide-react";
import type { Settings } from "@/lib/settings";

const naik = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.08 } }),
};

export default function Hero({ s }: { s: Settings }) {
  return (
    <section id="beranda" className="relative pt-32 lg:pt-40">
      <div className="wrap grid items-center gap-12 pb-16 lg:grid-cols-[1fr_1.05fr] lg:pb-24">
        <div>
          <motion.p variants={naik} initial="hidden" animate="show" custom={0} className="eyebrow">
            {s.hero_eyebrow}
          </motion.p>

          <motion.h1
            variants={naik}
            initial="hidden"
            animate="show"
            custom={1}
            className="mt-4 text-[clamp(2.5rem,6vw,4rem)] leading-[1.08]"
          >
            {s.hero_title_top}
            <br />
            <span className="text-brand-600">{s.hero_title_accent}</span>
          </motion.h1>

          <motion.div variants={naik} initial="hidden" animate="show" custom={2} className="ornament mt-6" />

          <motion.p
            variants={naik}
            initial="hidden"
            animate="show"
            custom={3}
            className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-600"
          >
            {s.hero_subtitle}
          </motion.p>

          <motion.div variants={naik} initial="hidden" animate="show" custom={4} className="mt-8 flex flex-wrap gap-3">
            <a href="#menu" className="btn-primary group">
              Lihat Menu
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a href="#reservasi" className="btn-ghost">
              <CalendarDays className="size-4" /> Reservasi Sekarang
            </a>
          </motion.div>

          <motion.div variants={naik} initial="hidden" animate="show" custom={5} className="mt-9 flex items-center gap-4">
            <div className="flex -space-x-2.5">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="grid size-9 place-items-center rounded-full border-2 border-white bg-brand-100 text-xs font-bold text-brand-700"
                >
                  {["R", "D", "U", "B"][i]}
                </span>
              ))}
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-bold">
                {s.hero_rating}
                <Star className="size-3.5 fill-brand-600 text-brand-600" />
              </p>
              <p className="text-xs text-ink-400">{s.hero_rating_note}</p>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="relative mx-auto aspect-square w-full max-w-lg overflow-hidden rounded-full border-8 border-white shadow-[var(--shadow-lift)]">
            <Image
              src={s.hero_image}
              alt="Hidangan andalan"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 520px"
              className="object-cover"
            />
          </div>

          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="glass absolute bottom-6 left-0 rounded-2xl px-5 py-4 shadow-[var(--shadow-soft)]"
          >
            <p className="text-[10px] font-bold tracking-widest text-brand-600">DIMASAK</p>
            <p className="font-[family-name:var(--font-display)] text-xl font-bold">Hari ini</p>
            <p className="text-[11px] text-ink-400">bukan kemarin</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
