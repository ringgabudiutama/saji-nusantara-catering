import { wajibMasuk } from "@/lib/auth";
import { ambilPesanan } from "@/lib/data-admin";
import PageHead from "@/components/admin/page-head";
import LaporanHarian from "@/components/admin/laporan-harian";

export const dynamic = "force-dynamic";

export default async function AdminLaporanPage() {
  await wajibMasuk();
  const rows = await ambilPesanan();

  return (
    <>
      <PageHead title="Laporan harian" note="Rekap penjualan per hari, bisa diunduh ke Excel atau dicetak." />
      <LaporanHarian rows={rows.map((r) => ({ ...r, proofImage: r.proofImage === "SIMULASI" ? "SIMULASI" : r.proofImage ? "ADA" : null, createdAt: r.createdAt.toISOString() }))} />
    </>
  );
}
