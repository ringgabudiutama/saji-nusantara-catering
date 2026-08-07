import { sudahMasuk } from "@/lib/auth";
import Sidebar from "@/components/admin/sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Halaman masuk memakai tata letak polos.
  if (!(await sudahMasuk())) return <>{children}</>;

  return (
    <div className="wrap py-6 lg:py-10">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr] lg:items-start">
        <Sidebar />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
