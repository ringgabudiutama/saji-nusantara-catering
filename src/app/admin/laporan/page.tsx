import { prisma } from "@/lib/prisma";
import PageHead from "@/components/admin/page-head";
import LaporanHarian from "@/components/admin/laporan-harian";

export const dynamic = "force-dynamic";

export default async function AdminLaporanPage() {
  const rows = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: { select: { id: true, name: true, price: true, qty: true } } },
  });

  return (
    <>
      <PageHead title="Laporan Harian" note="Rekap penjualan per hari, siap diunduh untuk arsip atau laporan ke atasan." />
      <LaporanHarian rows={rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))} />
    </>
  );
}
