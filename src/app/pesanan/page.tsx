import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Halaman from "@/components/halaman";
import CariPesanan from "@/components/struk/cari-pesanan";
import { LencanaPesanan, LencanaReservasi } from "@/components/struk/lencana";
import { pesananSaya, reservasiSaya } from "@/lib/milik";
import { prisma } from "@/lib/prisma";
import { rupiah, tanggal } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cek pesanan" };

export default async function CekPesananPage() {
  const [kode, id] = [await pesananSaya(), await reservasiSaya()];
  const [pesanan, reservasi] = await Promise.all([
    prisma.order.findMany({ where: { code: { in: kode } }, orderBy: { createdAt: "desc" } }),
    prisma.reservation.findMany({ where: { id: { in: id } }, orderBy: { createdAt: "desc" } }),
  ]);
  const baris = "flex items-center gap-4 px-5 py-4 hover:bg-brand-50";

  return (
    <Halaman>
      <h1 className="text-[clamp(1.9rem,4vw,2.75rem)]">Cek pesanan</h1>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.2fr]">
        <CariPesanan />
        <div className="grid gap-6">
          <section className="card overflow-hidden">
            <h2 className="border-b px-5 py-4 text-lg">Pesananmu di perangkat ini</h2>
            {pesanan.length === 0 ? (
              <p className="px-5 py-8 text-ink-600">Belum ada. <Link href="/#menu" className="font-semibold text-brand-600 underline underline-offset-4">Pilih menu dulu</Link></p>
            ) : (
              <ul className="divide-y">{pesanan.map((o) => (
                <li key={o.code}><Link href={`/struk/${o.code}`} className={baris}><span className="flex-1"><b>{o.code}</b><span className="block text-sm text-ink-400">{tanggal(o.createdAt)}, {rupiah(o.total)}</span></span><LencanaPesanan status={o.status} /><ChevronRight className="size-4 text-ink-400" /></Link></li>
              ))}</ul>
            )}
          </section>
          {reservasi.length > 0 && (
            <section className="card overflow-hidden">
              <h2 className="border-b px-5 py-4 text-lg">Reservasimu</h2>
              <ul className="divide-y">{reservasi.map((r) => (
                <li key={r.id}><Link href={`/reservasi/${r.id}`} className={baris}><span className="flex-1"><b>{tanggal(r.date)}, {r.time}</b><span className="block text-sm text-ink-400">{r.guests} orang</span></span><LencanaReservasi status={r.status} /><ChevronRight className="size-4 text-ink-400" /></Link></li>
              ))}</ul>
            </section>
          )}
        </div>
      </div>
    </Halaman>
  );
}
