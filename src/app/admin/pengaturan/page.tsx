import { getSettings } from "@/lib/settings-server";
import PageHead from "@/components/admin/page-head";
import SettingsForm from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";

export default async function AdminPengaturanPage() {
  const values = await getSettings();

  return (
    <>
      <PageHead
        title="Isi halaman"
        note="Seluruh teks, angka statistik, foto, dan data kontak di landing page diatur dari sini."
      />
      <SettingsForm values={values} />
    </>
  );
}
