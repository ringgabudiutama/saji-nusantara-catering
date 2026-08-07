"use client";

import { useActionState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { CalendarCheck, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { buatReservasi } from "@/app/actions";
import SectionTitle from "./section-title";

export default function Reserve({ whatsapp }: { whatsapp: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(buatReservasi, null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(state.pesan);
      formRef.current?.reset();
    } else {
      toast.error(state.pesan);
    }
  }, [state]);

  return (
    <section id="reservasi" className="wrap py-20 lg:py-28">
      <SectionTitle eyebrow="RESERVASI" title="Amankan Meja Anda Malam Ini" />

      <motion.form
        ref={formRef}
        action={action}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="card mx-auto mt-10 max-w-3xl p-6 sm:p-9"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="text-xs font-semibold">Nama</span>
            <input name="name" required className="field mt-1.5" placeholder="Nama lengkap" />
          </label>

          <label>
            <span className="text-xs font-semibold">Nomor HP</span>
            <input name="phone" required className="field mt-1.5" placeholder="08…" />
          </label>

          <label>
            <span className="text-xs font-semibold">Jumlah orang</span>
            <input name="guests" type="number" min={1} defaultValue={2} required className="field mt-1.5" />
          </label>

          <label>
            <span className="text-xs font-semibold">Tanggal</span>
            <input name="date" type="date" required className="field mt-1.5" />
          </label>

          <label>
            <span className="text-xs font-semibold">Jam</span>
            <input name="time" type="time" defaultValue="19:00" required className="field mt-1.5" />
          </label>

          <label className="sm:col-span-2">
            <span className="text-xs font-semibold">Permintaan khusus</span>
            <textarea
              name="note"
              rows={3}
              className="field mt-1.5"
              placeholder="Meja dekat jendela, kursi bayi, alergi tertentu"
            />
          </label>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={pending} className="btn-primary flex-1 justify-center disabled:opacity-60">
            <CalendarCheck className="size-4" />
            {pending ? "Mengirim…" : "Kirim Reservasi"}
          </button>

          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost flex-1 justify-center"
          >
            <MessageCircle className="size-4" /> Tanya lewat WhatsApp
          </a>
        </div>

        <p className="mt-4 text-center text-xs text-ink-400">
          Reservasi masuk langsung ke panel admin. Konfirmasi dikirim maksimal 1 jam kerja.
        </p>
      </motion.form>
    </section>
  );
}
