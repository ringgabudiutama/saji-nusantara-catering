"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bike,
  CheckCircle2,
  Clock3,
  Copy,
  Landmark,
  MapPin,
  QrCode,
  ReceiptText,
  Store,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { unggahBuktiTransfer } from "@/app/actions";
import { cn, rupiah, tanggal } from "@/lib/utils";

export type StrukItem = { id: string; name: string; price: number; qty: number };

export type StrukOrder = {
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
  createdAt: string;
  items: StrukItem[];
};

export type StrukPayment = {
  qrisImage: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
};

const STATUS_META: Record<string, { label: string; warna: string; icon: typeof Clock3 }> = {
  MENUNGGU_BAYAR: { label: "Menunggu Pembayaran", warna: "bg-amber-100 text-amber-700", icon: Clock3 },
  MENUNGGU_KONFIRMASI: { label: "Menunggu Konfirmasi Admin", warna: "bg-blue-100 text-blue-700", icon: Clock3 },
  LUNAS: { label: "Lunas", warna: "bg-emerald-100 text-emerald-700", icon: CheckCircle2 },
  DIBATALKAN: { label: "Dibatalkan", warna: "bg-ink-900/10 text-ink-400", icon: XCircle },
};

export default function StrukView({ order, payment }: { order: StrukOrder; payment: StrukPayment }) {
  const [state, action, pending] = useActionState(unggahBuktiTransfer, null);
  const [preview, setPreview] = useState<string | null>(null);
  const meta = STATUS_META[order.status] ?? STATUS_META.MENUNGGU_BAYAR;

  useEffect(() => {
    if (!state) return;
    state.ok ? toast.success(state.pesan) : toast.error(state.pesan);
  }, [state]);

  const salinRekening = async () => {
    await navigator.clipboard.writeText(payment.accountNumber);
    toast.success("Nomor rekening disalin.");
  };

  return (
    <div className="wrap grid min-h-svh place-items-center py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg"
      >
        <div className="card overflow-hidden">
          <div className="bg-[var(--band)] px-6 py-7 text-center text-white">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-white/10">
              <ReceiptText className="size-5" />
            </span>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/50">Struk Pesanan</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold">{order.code}</p>
            <p className="mt-1 text-xs text-white/40">{tanggal(order.createdAt)}</p>
          </div>

          <div className="p-6">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold",
                meta.warna
              )}
            >
              <meta.icon className="size-3.5" /> {meta.label}
            </span>

            <div className="mt-5 grid gap-2 text-sm">
              <div className="flex justify-between text-ink-400">
                <span>Nama</span>
                <span className="font-medium text-ink-900">{order.name}</span>
              </div>
              <div className="flex justify-between text-ink-400">
                <span>Nomor HP</span>
                <span className="font-medium text-ink-900">{order.phone}</span>
              </div>
              <div className="flex justify-between text-ink-400">
                <span>Cara ambil</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-ink-900">
                  {order.orderType === "DELIVERY" ? <Bike className="size-3.5" /> : <Store className="size-3.5" />}
                  {order.orderType === "DELIVERY" ? "Diantar" : "Makan di Tempat"}
                </span>
              </div>
              {order.orderType === "DELIVERY" && order.address && (
                <div className="flex justify-between gap-4 text-ink-400">
                  <span className="inline-flex items-center gap-1.5 shrink-0">
                    <MapPin className="size-3.5" /> Alamat
                  </span>
                  <span className="text-right font-medium text-ink-900">{order.address}</span>
                </div>
              )}
              {order.note && (
                <div className="flex justify-between gap-4 text-ink-400">
                  <span>Catatan</span>
                  <span className="text-right font-medium italic text-ink-900">&ldquo;{order.note}&rdquo;</span>
                </div>
              )}
            </div>

            <div className="mt-5 grid gap-2.5 border-t pt-4">
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center justify-between text-sm">
                  <span className="text-ink-600">
                    {it.qty}× {it.name}
                  </span>
                  <span className="font-medium">{rupiah(it.price * it.qty)}</span>
                </div>
              ))}
              {order.orderType === "DELIVERY" && (
                <div className="flex items-center justify-between text-sm text-ink-600">
                  <span>Ongkir (estimasi)</span>
                  <span className="font-medium">
                    {rupiah(order.total - order.items.reduce((s, it) => s + it.price * it.qty, 0))}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t pt-4">
              <span className="text-sm font-bold">Total</span>
              <span className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-600">
                {rupiah(order.total)}
              </span>
            </div>
          </div>
        </div>

        {order.status === "MENUNGGU_BAYAR" && (
          <div className="card mt-4 p-6">
            <h3 className="text-sm font-bold">Instruksi Pembayaran</h3>

            {order.paymentMethod === "QRIS" ? (
              <div className="mt-4 text-center">
                {payment.qrisImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={payment.qrisImage}
                    alt="Kode QRIS"
                    className="mx-auto h-56 w-56 rounded-2xl border object-contain p-2"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed p-8 text-xs text-ink-400">
                    <QrCode className="size-8" />
                    Admin belum mengunggah gambar QRIS.
                  </div>
                )}
                <p className="mt-3 text-xs text-ink-400">
                  Scan lewat aplikasi e-wallet atau m-banking, lalu bayar tepat sesuai total.
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl bg-brand-50 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-white">
                    <Landmark className="size-4 text-brand-600" />
                  </span>
                  <div>
                    <p className="text-xs text-ink-400">{payment.bankName}</p>
                    <p className="text-sm font-bold tracking-wide">{payment.accountNumber}</p>
                    <p className="text-xs text-ink-600">a.n. {payment.accountHolder}</p>
                  </div>
                  <button
                    type="button"
                    onClick={salinRekening}
                    aria-label="Salin nomor rekening"
                    className="ml-auto grid size-9 place-items-center rounded-full border hover:border-brand-600 hover:text-brand-600"
                  >
                    <Copy className="size-3.5" />
                  </button>
                </div>
              </div>
            )}

            <p className="mt-4 text-center text-sm">
              Jumlah yang harus dibayar:{" "}
              <span className="font-bold text-brand-600">{rupiah(order.total)}</span>
            </p>

            <form action={action} className="mt-5 border-t pt-5">
              <input type="hidden" name="orderId" value={order.id} />
              <div>
                <span className="text-xs font-semibold">Unggah Bukti Transfer</span>
                <label className="mt-1.5 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center text-xs text-ink-400 transition-colors hover:border-brand-600 hover:text-brand-600">
                  {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview} alt="Pratinjau bukti" className="h-32 rounded-xl object-contain" />
                  ) : (
                    <>
                      <UploadCloud className="size-6" />
                      Ketuk untuk pilih foto bukti transfer
                    </>
                  )}
                  <input
                    name="bukti"
                    type="file"
                    accept="image/*"
                    required
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setPreview(URL.createObjectURL(file));
                    }}
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={pending}
                className="btn-primary mt-4 w-full justify-center disabled:opacity-60"
              >
                {pending ? "Mengunggah…" : "Kirim Bukti Transfer"}
              </button>
            </form>
          </div>
        )}

        {order.status === "MENUNGGU_KONFIRMASI" && order.proofImage && (
          <div className="card mt-4 p-6 text-center">
            <h3 className="text-sm font-bold">Bukti Transfer Terkirim</h3>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={order.proofImage}
              alt="Bukti transfer"
              className="mx-auto mt-3 h-40 rounded-xl border object-contain"
            />
            <p className="mt-3 text-xs text-ink-400">
              Admin sedang memeriksa pembayaranmu. Halaman ini otomatis berubah jadi &ldquo;Lunas&rdquo; setelah dikonfirmasi.
            </p>
          </div>
        )}

        {order.status === "LUNAS" && (
          <div className="card mt-4 p-6 text-center">
            <CheckCircle2 className="mx-auto size-9 text-emerald-600" />
            <p className="mt-2 text-sm font-bold text-emerald-700">Pembayaran lunas, terima kasih!</p>
            <p className="mt-1 text-xs text-ink-400">Tunjukkan struk ini ke kasir bila diperlukan.</p>
          </div>
        )}

        <Link href="/#menu" className="btn-ghost mt-4 w-full justify-center">
          Pesan Menu Lainnya
        </Link>
      </motion.div>
    </div>
  );
}