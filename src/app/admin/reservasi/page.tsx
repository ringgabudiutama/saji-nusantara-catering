import { prisma } from "@/lib/prisma";
import PageHead from "@/components/admin/page-head";
import ReservationList from "@/components/admin/reservation-list";

export const dynamic = "force-dynamic";

export default async function AdminReservasiPage() {
  const rows = await prisma.reservation.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <>
      <PageHead title="Reservasi" note="Semua permintaan meja dari formulir di landing page." />
      <ReservationList rows={rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))} />
    </>
  );
}
