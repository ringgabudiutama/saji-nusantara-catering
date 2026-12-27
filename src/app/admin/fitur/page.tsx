import { wajibMasuk } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHead from "@/components/admin/page-head";
import FeatureManager from "@/components/admin/feature-manager";

export const dynamic = "force-dynamic";

export default async function AdminFiturPage() {
  await wajibMasuk();
  const items = await prisma.feature.findMany({ orderBy: { order: "asc" } });

  return (
    <>
      <PageHead title="Kartu keunggulan" note="Empat kartu pertama tampil di bawah foto depan." />
      <FeatureManager items={items} />
    </>
  );
}
