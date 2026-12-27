import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { masukCoba } from "@/app/actions";
import Halaman from "@/components/halaman";
import { LencanaReservasi } from "@/components/struk/lencana";
import SegarOtomatis from "@/components/struk/segar-otomatis";
import Cetak from "@/components/struk/cetak";
import { sudahMasuk } from "@/lib/auth";
import { reservasiSaya } from "@/lib/milik";
import { prisma } from "@/lib/prisma";
import { tanggal } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bukti reservasi", robots: { index: false } };

export default async function ReservasiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await reservasiSaya()).includes(id) && !(await sudahMasuk())) notFound();
  const r = await prisma.reservation.findUnique({ where: { id } });
  if (!r) notFound();

  const baris = [["Nama", r.name], ["Nomor HP", r.phone], ["Tanggal", tanggal(r.date)], ["Jam", `${r.time} WIB`], ["Jumlah orang", `${r.guests} orang`], ...(r.note ? [["Permintaan", r.note]] : [])];

  return (
    <Halaman>
      {r.status === "BARU" && <SegarOtomatis />}
      <div className="mx-auto max-w-lg">
        <article className="card overflow-hidden">
          <header className="bg-brand-600 px-6 py-7 text-white">
            <h1 className="text-2xl">{r.status === "DIKONFIRMASI" ? "Mejamu sudah siap" : r.status === "BARU" ? "Reservasi terkirim" : "Bukti reservasi"}</h1>
            <p className="mt-1.5 text-[#ffdedb]">{r.status === "BARU" ? "Admin akan mengonfirmasi. Halaman ini berubah sendiri." : "Tunjukkan halaman ini saat datang."}</p>
          </header>
          <div className="p-6">
            <LencanaReservasi status={r.status} />
            <dl className="mt-5 grid gap-3">{baris.map(([k, v]) => <div key={k} className="flex justify-between gap-6"><dt className="text-ink-400">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl>
          </div>
        </article>
        <div className="tanpa-cetak mt-4 flex flex-wrap gap-3"><Cetak /><Link href="/pesanan" className="btn-ghost flex-1">Semua pesananku</Link></div>
        {r.status === "BARU" && (
          <form action={masukCoba} className="tanpa-cetak card mt-4 p-6">
            <input type="hidden" name="tujuan" value="/admin/reservasi" />
            <h2 className="text-lg">Lihat dari sisi pemilik</h2>
            <p className="mt-1.5 leading-relaxed text-ink-600">Ini restoran contoh. Buka mode coba admin, lalu konfirmasi reservasimu sendiri.</p>
            <button className="btn-kunyit mt-4">Coba sebagai admin</button>
          </form>
        )}
      </div>
    </Halaman>
  );
}
