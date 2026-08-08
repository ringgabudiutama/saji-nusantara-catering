"use client";

import { useEffect, useState } from "react";
import { Bike, ImageOff, MapPin, Phone, QrCode, Landmark, ShoppingBag, Store, UserRound } from "lucide-react";
import { toast } from "sonner";
import { ubahStatusPesanan } from "@/app/actions";
import { cn, rupiah, tanggal } from "@/lib/utils";

export type OrderItemRow = { id: string; name: string; price: number; qty: number };

export type OrderRow = {
  id: string;
  code: string;
  name: string;
  phone: string;
  note: string | null;
  orderType: string;
  address: string | null;
  paymentMethod: string;
  total: number;
  proofImage: string | null;
  status: string;
  handledBy: string | null;
  createdAt: string;
  items: OrderItemRow[];
};

const STATUS = ["MENUNGGU_BAYAR", "MENUNGGU_KONFIRMASI", "LUNAS", "DIBATALKAN"] as const;

const LABEL: Record<string, string> = {
  MENUNGGU_BAYAR: "Menunggu Bayar",
  MENUNGGU_KONFIRMASI: "Menunggu Konfirmasi",
  LUNAS: "Lunas",
  DIBATALKAN: "Dibatalkan",
};

const WARNA: Record<string, string> = {
  MENUNGGU_BAYAR: "bg-amber-100 text-amber-700",
  MENUNGGU_KONFIRMASI: "bg-blue-100 text-blue-700",
  LUNAS: "bg-emerald-100 text-emerald-700",
  DIBATALKAN: "bg-ink-900/5 text-ink-400 line-through",
};

const NAMA_ADMIN_KEY = "saji_nama_admin";

export default function OrderList({ rows }: { rows: OrderRow[] }) {
  const [namaAdmin, setNamaAdmin] = useState("");

  useEffect(() => {
    setNamaAdmin(localStorage.getItem(NAMA_ADMIN_KEY) ?? "");
  }, []);

  const ubahNama = (v: string) => {
    setNamaAdmin(v);
    localStorage.setItem(NAMA_ADMIN_KEY, v);
  };

  if (rows.length === 0) {
    return (
      <div className="card p-12 text-center">
        <ShoppingBag className="mx-auto size-9 text-brand-600" />
        <p className="mt-4 text-sm text-ink-600">Belum ada pesanan online masuk.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <UserRound className="size-4 shrink-0 text-brand-600" />
        <label className="min-w-0 flex-1 text-xs font-semibold text-ink-600">
          Nama admin bertugas hari ini
          <input
            value={namaAdmin}
            onChange={(e) => ubahNama(e.target.value)}
            placeholder="mis. Sofi"
            className="field mt-1.5 sm:max-w-xs"
          />
        </label>
        <p className="w-full text-[11px] text-ink-400 sm:w-auto">Otomatis dicatat tiap kamu ubah status pesanan.</p>
      </div>

      <div className="grid gap-3">
        {rows.map((o) => (
          <article key={o.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {o.code}
                  <span className={cn("rounded-full px-3 py-1 text-[10px] font-bold tracking-wider", WARNA[o.status])}>
                    {LABEL[o.status]}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold text-ink-600">
                    {o.orderType === "DELIVERY" ? <Bike className="size-3" /> : <Store className="size-3" />}
                    {o.orderType === "DELIVERY" ? "Antar" : "Di tempat"}
                  </span>
                </p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-400">
                  <span className="font-medium text-ink-900">{o.name}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="size-3.5" /> {o.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    {o.paymentMethod === "QRIS" ? <QrCode className="size-3.5" /> : <Landmark className="size-3.5" />}
                    {o.paymentMethod === "QRIS" ? "QRIS" : "Transfer Bank"}
                  </span>
                  <span>{tanggal(o.createdAt)}</span>
                </p>
                {o.orderType === "DELIVERY" && o.address && (
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs text-ink-600">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-600" /> {o.address}
                  </p>
                )}
                {o.note && <p className="mt-2 text-xs italic text-ink-600">&ldquo;{o.note}&rdquo;</p>}
                {o.handledBy && (
                  <p className="mt-2 text-[11px] text-ink-400">Ditangani oleh: <span className="font-semibold">{o.handledBy}</span></p>
                )}
              </div>

              <p className="font-[family-name:var(--font-display)] text-xl font-bold text-brand-600">
                {rupiah(o.total)}
              </p>
            </div>

            <div className="mt-3 grid gap-1 rounded-xl bg-cream-100 p-3 text-xs">
              {o.items.map((it) => (
                <div key={it.id} className="flex justify-between text-ink-600">
                  <span>
                    {it.qty}× {it.name}
                  </span>
                  <span>{rupiah(it.price * it.qty)}</span>
                </div>
              ))}
            </div>

            {o.proofImage ? (
              <a
                href={o.proofImage}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-brand-600 hover:underline"
              >
                Lihat bukti transfer
              </a>
            ) : (
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-400">
                <ImageOff className="size-3.5" /> Bukti transfer belum diunggah
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
              {STATUS.filter((s) => s !== o.status).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    ubahStatusPesanan(o.id, s, namaAdmin || undefined);
                    toast.success(`Status diubah ke ${LABEL[s].toLowerCase()}`);
                  }}
                  className="rounded-full border px-4 py-1.5 text-[11px] font-semibold transition-colors hover:border-brand-600 hover:text-brand-600"
                >
                  Tandai {LABEL[s].toLowerCase()}
                </button>
              ))}
              <a
                href={`https://wa.me/${o.phone.replace(/^0/, "62").replace(/\D/g, "")}`}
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
    </div>
  );
}