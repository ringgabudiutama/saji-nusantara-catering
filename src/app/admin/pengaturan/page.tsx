import { wajibMasuk } from "@/lib/auth";
import { getSettings } from "@/lib/settings-server";
import PageHead from "@/components/admin/page-head";
import SettingsForm from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";

export default async function AdminPengaturanPage() {
  await wajibMasuk();
  const values = await getSettings();

  return (
    <>
      <PageHead
        title="Isi halaman"
        note="Tulisan, foto, kontak, dan pembayaran di halaman depan diatur dari sini."
      />
      <SettingsForm values={values} />
    </>
  );
}
