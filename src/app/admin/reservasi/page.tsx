import { wajibMasuk } from "@/lib/auth";
import { ambilReservasi } from "@/lib/data-admin";
import PageHead from "@/components/admin/page-head";
import ReservationList from "@/components/admin/reservation-list";

export const dynamic = "force-dynamic";

export default async function AdminReservasiPage() {
  await wajibMasuk();
  const rows = await ambilReservasi();

  return (
    <>
      <PageHead title="Reservasi" note="Permintaan meja dari formulir di halaman depan." />
      <ReservationList rows={rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))} />
    </>
  );
}
