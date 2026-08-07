"use client";

import { CalendarDays, Phone, Users } from "lucide-react";
import { toast } from "sonner";
import { ubahStatusReservasi } from "@/app/actions";
import { cn, tanggal } from "@/lib/utils";

export type ReservationRow = {
  id: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  note: string | null;
  status: string;
  createdAt: string;
};

const STATUS = ["BARU", "DIKONFIRMASI", "SELESAI", "DIBATALKAN"] as const;

const WARNA: Record<string, string> = {
  BARU: "bg-brand-600 text-white",
  DIKONFIRMASI: "bg-brand-50 text-brand-700",
  SELESAI: "bg-ink-900/5 text-ink-600",
  DIBATALKAN: "bg-ink-900/5 text-ink-400 line-through",
};

export default function ReservationList({ rows }: { rows: ReservationRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="card p-12 text-center">
        <CalendarDays className="mx-auto size-9 text-brand-600" />
        <p className="mt-4 text-sm text-ink-600">Belum ada reservasi masuk.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {rows.map((r) => (
        <article key={r.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-semibold">{r.name}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-400">
                <span className="inline-flex items-center gap-1.5"><Phone className="size-3.5" /> {r.phone}</span>
                <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" /> {tanggal(r.date)} · {r.time}</span>
                <span className="inline-flex items-center gap-1.5"><Users className="size-3.5" /> {r.guests} orang</span>
              </p>
              {r.note && <p className="mt-2 text-xs italic text-ink-600">&ldquo;{r.note}&rdquo;</p>}
            </div>

            <span className={cn("rounded-full px-3 py-1 text-[10px] font-bold tracking-wider", WARNA[r.status])}>
              {r.status}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
            {STATUS.filter((s) => s !== r.status).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  ubahStatusReservasi(r.id, s);
                  toast.success(`Status diubah ke ${s.toLowerCase()}`);
                }}
                className="rounded-full border px-4 py-1.5 text-[11px] font-semibold transition-colors hover:border-brand-600 hover:text-brand-600"
              >
                Tandai {s.toLowerCase()}
              </button>
            ))}
            <a
              href={`https://wa.me/${r.phone.replace(/^0/, "62").replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="ml-auto rounded-full bg-brand-600 px-4 py-1.5 text-[11px] font-semibold text-white"
            >
              Hubungi WhatsApp
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
