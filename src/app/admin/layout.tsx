import { peran } from "@/lib/auth";
import { keluarAdmin } from "@/app/actions";
import Sidebar from "@/components/admin/sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const p = await peran();
  if (!p) return <>{children}</>;

  return (
    <div className="min-h-screen bg-cream-100">
      {p === "coba" && (
        <div className="bg-kunyit-400 text-brand-900">
          <form action={keluarAdmin} className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 text-sm font-medium">
            <p><b>Mode coba admin.</b> Nama pelanggan di sini karangan. Status pesanan boleh kamu ubah, sedangkan menu dan isi halaman tidak akan tersimpan.</p>
            <button className="rounded-lg bg-brand-900 px-4 py-2 font-semibold text-white">Selesai mencoba</button>
          </form>
        </div>
      )}
      <div className="wrap py-6 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[230px_1fr] lg:items-start">
          <Sidebar />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
