"use client";

import { motion } from "framer-motion";
import { ikonAtau } from "@/lib/icons";

export type FeatureData = { id: string; icon: string; title: string; description: string };

export default function Features({ items }: { items: FeatureData[] }) {
  if (items.length === 0) return null;

  return (
    <section className="wrap">
      <div className="grid gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4"
           style={{ background: "var(--band)" }}>
        {items.map((f, i) => {
          const Icon = ikonAtau(f.icon);
          return (
            <motion.article
              key={f.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="px-7 py-9 text-center text-white/90 lg:border-l lg:border-white/10 lg:first:border-l-0"
            >
              <span className="mx-auto grid size-14 place-items-center rounded-full border border-brand-400/50">
                <Icon className="size-6 text-brand-400" />
              </span>
              <h3 className="mt-5 text-sm font-bold uppercase tracking-widest text-white">{f.title}</h3>
              <p className="mt-3 text-[13px] leading-relaxed text-white/60">{f.description}</p>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
