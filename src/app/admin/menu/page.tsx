import { wajibMasuk } from "@/lib/auth";
import { fotoMenu } from "@/lib/foto";
import { prisma } from "@/lib/prisma";
import PageHead from "@/components/admin/page-head";
import MenuManager from "@/components/admin/menu-manager";

export const dynamic = "force-dynamic";

export default async function AdminMenuPage() {
  await wajibMasuk();
  const [dishes, categories] = await Promise.all([
    prisma.dish.findMany({
      include: { category: { select: { name: true } } },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
    prisma.category.findMany({
      include: { _count: { select: { dishes: true } } },
      orderBy: { order: "asc" },
    }),
  ]);

  return (
    <>
      <PageHead title="Menu" note="Tambah, ubah, atau sembunyikan hidangan yang tampil di halaman depan." />
      <MenuManager dishes={dishes.map((d) => ({ ...d, image: fotoMenu(d.image) }))} categories={categories} />
    </>
  );
}
