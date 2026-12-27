import { wajibMasuk } from "@/lib/auth";
import { ambilPesanan } from "@/lib/data-admin";
import PageHead from "@/components/admin/page-head";
import OrderList from "@/components/admin/order-list";

export const dynamic = "force-dynamic";

export default async function AdminPesananPage() {
  await wajibMasuk();
  const rows = await ambilPesanan();

  return (
    <>
      <PageHead title="Pesanan" note="Cek pembayarannya, lalu tandai lunas. Pembeli langsung melihat perubahannya di struk." />
      <OrderList rows={rows.map((r) => ({ ...r, proofImage: r.proofImage === "SIMULASI" ? "SIMULASI" : r.proofImage ? "ADA" : null, createdAt: r.createdAt.toISOString() }))} />
    </>
  );
}
