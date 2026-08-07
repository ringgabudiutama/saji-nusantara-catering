import { prisma } from "@/lib/prisma";
import PageHead from "@/components/admin/page-head";
import OrderList from "@/components/admin/order-list";

export const dynamic = "force-dynamic";

export default async function AdminPesananPage() {
  const rows = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: { select: { id: true, name: true, price: true, qty: true } } },
  });

  return (
    <>
      <PageHead title="Pesanan Online" note="Semua pesanan lewat keranjang di landing page, lengkap dengan status pembayaran." />
      <OrderList rows={rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))} />
    </>
  );
}
