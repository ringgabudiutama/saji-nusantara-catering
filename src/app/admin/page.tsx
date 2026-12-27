import Link from "next/link";
import { CalendarCheck, ShoppingBag, UtensilsCrossed, Wallet } from "lucide-react";
import PageHead from "@/components/admin/page-head";
import { LencanaPesanan, LencanaReservasi } from "@/components/struk/lencana";
import { wajibMasuk } from "@/lib/auth";
import { ambilPesanan, ambilReservasi } from "@/lib/data-admin";
import { prisma } from "@/lib/prisma";
import { rupiah, tanggal } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminBeranda() {
  await wajibMasuk();
  const [menu, pesanan, reservasi] = await Promise.all([prisma.dish.count({ where: { isAvailable: true } }), ambilPesanan(), ambilReservasi()]);
  const perlu = pesanan.filter((o) => o.status === "MENUNGGU_KONFIRMASI").length;
  const lunas = pesanan.filter((o) => o.status === "LUNAS").reduce((s, o) => s + o.total, 0);

  const kartu = [
    { label: "Perlu dikonfirmasi", value: perlu, note: "pesanan sudah dibayar", href: "/admin/pesanan", icon: ShoppingBag },
    { label: "Reservasi baru", value: reservasi.filter((r) => r.status === "BARU").length, note: "belum dikonfirmasi", href: "/admin/reservasi", icon: CalendarCheck },
    { label: "Penjualan lunas", value: rupiah(lunas), note: "semua waktu", href: "/admin/laporan", icon: Wallet },
    { label: "Menu tampil", value: menu, note: "di halaman depan", href: "/admin/menu", icon: UtensilsCrossed },
  ];
  const kotak = "card overflow-hidden";

  return (
    <>
      <PageHead title="Ringkasan" note="Yang perlu dikerjakan hari ini." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kartu.map((k) => (
          <Link key={k.label} href={k.href} className="card card-hover p-5">
            <k.icon className="size-6 text-brand-600" />
            <p className="mt-4 text-2xl font-extrabold tracking-tight">{k.value}</p>
            <p className="mt-1 font-semibold">{k.label}</p>
            <p className="text-sm text-ink-400">{k.note}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
        <section className={kotak}>
          <h2 className="border-b px-5 py-4 text-lg">Pesanan terakhir</h2>
          {pesanan.length === 0 ? <p className="p-5 text-ink-600">Belum ada pesanan.</p> : (
            <ul className="divide-y">{pesanan.slice(0, 5).map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 px-5 py-3.5"><span><b>{o.name}</b><span className="block text-sm text-ink-400">{o.code}, {rupiah(o.total)}</span></span><LencanaPesanan status={o.status} /></li>
            ))}</ul>
          )}
        </section>
        <section className={kotak}>
          <h2 className="border-b px-5 py-4 text-lg">Reservasi terakhir</h2>
          {reservasi.length === 0 ? <p className="p-5 text-ink-600">Belum ada reservasi.</p> : (
            <ul className="divide-y">{reservasi.slice(0, 5).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3.5"><span><b>{r.name}</b><span className="block text-sm text-ink-400">{tanggal(r.date)}, {r.time}, {r.guests} orang</span></span><LencanaReservasi status={r.status} /></li>
            ))}</ul>
          )}
        </section>
      </div>
    </>
  );
}
