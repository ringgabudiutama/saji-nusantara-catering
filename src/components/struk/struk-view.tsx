"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { startTransition, useActionState, useEffect, useState, useTransition } from "react";
import { Check, Copy, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { masukCoba, simulasiBayar, unggahBuktiTransfer } from "@/app/actions";
import { kecilkanFoto } from "@/lib/kecilkan";
import { cn, rupiah, tanggal } from "@/lib/utils";
import Cetak from "./cetak";
import { LencanaPesanan } from "./lencana";
import SegarOtomatis from "./segar-otomatis";

type StrukOrder = {
  code: string; name: string; phone: string; note: string | null; orderType: string; address: string | null; paymentMethod: string;
  total: number; proofImage: string | null; status: string; createdAt: string; items: { id: string; name: string; price: number; qty: number }[];
};
type StrukPayment = { qrisImage: string; bankName: string; accountNumber: string; accountHolder: string; contoh: boolean };

const LANGKAH = ["Dipesan", "Dibayar", "Dikonfirmasi"];

export default function StrukView({ order, payment }: { order: StrukOrder; payment: StrukPayment }) {
  const tahap = { MENUNGGU_BAYAR: 1, MENUNGGU_KONFIRMASI: 2, LUNAS: 3 }[order.status] ?? 0;
  const subtotal = order.items.reduce((s, it) => s + it.price * it.qty, 0);
  const baris = [
    ["Nama", order.name], ["Nomor HP", order.phone], ["Cara ambil", order.orderType === "DELIVERY" ? "Diantar" : "Makan di tempat"],
    ...(order.address ? [["Alamat", order.address]] : []), ...(order.note ? [["Catatan", order.note]] : []),
    ["Bayar pakai", order.paymentMethod === "QRIS" ? "QRIS" : "Transfer bank"],
  ];

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-2">
      {order.status === "MENUNGGU_KONFIRMASI" && <SegarOtomatis />}

      <article className="card overflow-hidden">
        <header className="bg-brand-600 px-6 py-7 text-white">
          <p className="text-[#ffdedb]">Struk pesanan, {tanggal(order.createdAt)}</p>
          <h1 className="mt-1 text-3xl">{order.code}</h1>
        </header>
        <div className="p-6">
          <LencanaPesanan status={order.status} />
          {tahap > 0 && (
            <ol className="mt-5 grid grid-cols-3 gap-2 text-sm font-semibold">
              {LANGKAH.map((l, i) => (
                <li key={l} className={cn("border-t-4 pt-2", i < tahap ? "border-brand-600" : "text-ink-400")}><span className="flex items-center gap-1.5">{i < tahap && <Check className="size-4 text-brand-600" />}{l}</span></li>
              ))}
            </ol>
          )}
          <dl className="mt-6 grid gap-2.5 text-[15px]">{baris.map(([k, v]) => <div key={k} className="flex justify-between gap-6"><dt className="shrink-0 text-ink-400">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl>
          <ul className="mt-5 grid gap-2.5 border-t pt-5 text-[15px]">
            {order.items.map((it) => <li key={it.id} className="flex justify-between gap-6"><span>{it.qty} x {it.name}</span><span className="font-semibold">{rupiah(it.price * it.qty)}</span></li>)}
            {order.orderType === "DELIVERY" && <li className="flex justify-between"><span>Ongkir</span><span className="font-semibold">{order.total > subtotal ? rupiah(order.total - subtotal) : "Gratis"}</span></li>}
          </ul>
          <p className="mt-5 flex items-center justify-between border-t pt-5"><b>Total</b><b className="text-3xl font-extrabold tracking-tight text-brand-600">{rupiah(order.total)}</b></p>
        </div>
      </article>

      <div className="tanpa-cetak grid gap-4">
        {order.status === "MENUNGGU_BAYAR" && <Bayar order={order} payment={payment} />}

        {order.status === "MENUNGGU_KONFIRMASI" && (
          <section className="card p-6">
            <h2 className="text-xl">Pembayaran sedang dicek</h2>
            <p className="mt-2 leading-relaxed text-ink-600">Status di struk ini berubah sendiri begitu admin mengonfirmasi.</p>
            {order.proofImage === "ADA" && <img src={`/bukti/${order.code}`} alt="Bukti pembayaranmu" className="mt-4 max-h-56 rounded-xl border object-contain" />}
            {payment.contoh && (
              <form action={masukCoba} className="mt-5 rounded-xl bg-cream-100 p-4">
                <input type="hidden" name="tujuan" value="/admin/pesanan" />
                <p className="font-semibold">Mau lihat dari sisi pemilik?</p>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-600">Buka mode coba admin, lalu tandai pesanan ini lunas.</p>
                <button className="btn-kunyit mt-3">Coba sebagai admin</button>
              </form>
            )}
          </section>
        )}

        {order.status === "LUNAS" && <section className="card p-6"><h2 className="text-xl">Lunas, terima kasih</h2><p className="mt-2 leading-relaxed text-ink-600">{order.orderType === "DELIVERY" ? "Dapur mulai menyiapkan pesananmu untuk diantar." : "Tunjukkan struk ini ke kasir saat datang."}</p></section>}
        {order.status === "DIBATALKAN" && <section className="card p-6"><h2 className="text-xl">Pesanan ini dibatalkan</h2><p className="mt-2 text-ink-600">Kamu bisa memesan lagi kapan saja.</p></section>}

        <div className="flex flex-wrap gap-3"><Cetak /><Link href="/#menu" className="btn-ghost flex-1">Pesan lagi</Link></div>
      </div>
    </div>
  );
}

function Bayar({ order, payment }: { order: StrukOrder; payment: StrukPayment }) {
  const [state, action, pending] = useActionState(unggahBuktiTransfer, null);
  const [foto, setFoto] = useState<{ file: File; url: string } | null>(null);
  const [simulasi, jalankan] = useTransition();

  useEffect(() => {
    if (state) (state.ok ? toast.success : toast.error)(state.pesan);
  }, [state]);

  const kirim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foto) return void toast.error("Pilih foto bukti pembayaran dulu.");
    const d = new FormData();
    d.set("code", order.code);
    d.set("bukti", foto.file);
    startTransition(() => action(d));
  };

  if (payment.contoh) {
    return (
      <section className="card p-6">
        <h2 className="text-xl">Bayar {rupiah(order.total)}</h2>
        <p className="mt-2 leading-relaxed text-ink-600">Ini restoran contoh untuk portofolio, jadi jangan kirim uang sungguhan. Tekan tombol ini untuk melanjutkan alurnya.</p>
        <button type="button" disabled={simulasi} className="btn-primary mt-5 w-full !py-3.5" onClick={() => jalankan(async () => { const h = await simulasiBayar(order.code); (h.ok ? toast.success : toast.error)(h.pesan); })}>
          {simulasi ? "Memproses…" : "Simulasikan pembayaran"}
        </button>
      </section>
    );
  }

  return (
    <section className="card p-6">
      <h2 className="text-xl">Bayar {rupiah(order.total)}</h2>
      {order.paymentMethod === "QRIS" && payment.qrisImage ? (
        <><img src={payment.qrisImage} alt="Kode QRIS" className="mx-auto mt-4 size-60 rounded-xl border object-contain p-2" /><p className="mt-3 text-ink-600">Pindai dari aplikasi bank atau dompet digital.</p></>
      ) : (
        <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-cream-100 p-4">
          <p><span className="text-ink-600">{payment.bankName}</span><b className="block text-lg">{payment.accountNumber}</b><span className="text-ink-600">a.n. {payment.accountHolder}</span></p>
          <button type="button" className="btn-ghost !px-3" aria-label="Salin nomor rekening" onClick={async () => { await navigator.clipboard.writeText(payment.accountNumber); toast.success("Nomor rekening disalin."); }}><Copy className="size-4" /></button>
        </div>
      )}
      <form onSubmit={kirim} className="mt-5 border-t pt-5">
        <label className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 text-center text-ink-600 hover:border-brand-600">
          {foto ? <img src={foto.url} alt="Bukti yang dipilih" className="h-40 rounded-lg object-contain" /> : <><UploadCloud className="size-7 text-brand-600" /> Pilih foto bukti pembayaran</>}
          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const kecil = await kecilkanFoto(f); setFoto({ file: kecil, url: URL.createObjectURL(kecil) }); }} />
        </label>
        <button disabled={pending} className="btn-primary mt-4 w-full">{pending ? "Mengirim…" : "Kirim bukti pembayaran"}</button>
      </form>
    </section>
  );
}
