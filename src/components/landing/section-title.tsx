"use client";

import { motion } from "framer-motion";

export default function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center text-center"
    >
      <span className="ornament eyebrow">{eyebrow}</span>
      <h2 className="mt-4 text-[clamp(1.75rem,4vw,2.75rem)]">{title}</h2>
    </motion.div>
  );
}
