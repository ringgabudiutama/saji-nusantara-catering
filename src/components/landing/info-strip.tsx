"use client";

import { motion } from "framer-motion";
import { Clock, MapPin, Phone, Truck } from "lucide-react";
import type { Settings } from "@/lib/settings";

export default function InfoStrip({ s }: { s: Settings }) {
  const items = [
    { icon: Truck, title: s.info_delivery, note: s.info_delivery_note, href: null },
    { icon: Clock, title: s.info_hours, note: s.info_hours_note, href: null },
    { icon: MapPin, title: s.info_address, note: s.info_address_note, href: `https://maps.google.com/?q=${encodeURIComponent(`${s.info_address} ${s.info_address_note}`)}` },
    { icon: Phone, title: s.info_phone, note: "Klik untuk menelepon", href: `tel:${s.info_phone.replace(/\s/g, "")}` },
  ];

  return (
    <section id="kontak" className="wrap py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="card grid divide-y sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        {items.map((it) => {
          const isi = (
            <>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-50">
                <it.icon className="size-5 text-brand-600" />
              </span>
              <span>
                <span className="block text-sm font-bold">{it.title}</span>
                <span className="mt-0.5 block text-xs text-ink-400">{it.note}</span>
              </span>
            </>
          );

          return it.href ? (
            <a
              key={it.title}
              href={it.href}
              target={it.href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="flex items-center gap-4 p-6 transition-colors hover:bg-brand-50/60"
            >
              {isi}
            </a>
          ) : (
            <div key={it.title} className="flex items-center gap-4 p-6">
              {isi}
            </div>
          );
        })}
      </motion.div>
    </section>
  );
}
