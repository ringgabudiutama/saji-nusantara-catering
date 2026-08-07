import { prisma } from "@/lib/prisma";
import PageHead from "@/components/admin/page-head";
import FeatureManager from "@/components/admin/feature-manager";

export const dynamic = "force-dynamic";

export default async function AdminFiturPage() {
  const items = await prisma.feature.findMany({ orderBy: { order: "asc" } });

  return (
    <>
      <PageHead title="Kartu keunggulan" note="Empat kartu pertama yang tampil di pita gelap bawah hero." />
      <FeatureManager items={items} />
    </>
  );
}
