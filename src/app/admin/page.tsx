import Link from "next/link";
import { CalendarCheck, Sparkles, UtensilsCrossed } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { tanggal } from "@/lib/utils";
import PageHead from "@/components/admin/page-head";

export const dynamic = "force-dynamic";

export default async function AdminBeranda() {
  const [menu, kategori, fitur, baru, terakhir] = await Promise.all([
    prisma.dish.count(),
    prisma.category.count(),
    prisma.feature.count(),
    prisma.reservation.count({ where: { status: "BARU" } }),
    prisma.reservation.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const kartu = [
    { label: "Menu terdaftar", value: menu, note: `${kategori} kategori`, href: "/admin/menu", icon: UtensilsCrossed },
    { label: "Kartu keunggulan", value: fitur, note: "tampil di pita gelap", href: "/admin/fitur", icon: Sparkles },
    { label: "Reservasi baru", value: baru, note: "belum dikonfirmasi", href: "/admin/reservasi", icon: CalendarCheck },
  ];

  return (
    <>
      <PageHead
        title="Ringkasan"
        note="Setiap perubahan di sini langsung terlihat di landing page tanpa perlu menyentuh kode."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {kartu.map((k) => (
          <Link key={k.label} href={k.href} className="card card-hover p-6">
            <k.icon className="size-6 text-brand-600" />
            <p className="mt-5 font-[family-name:var(--font-display)] text-3xl font-bold">{k.value}</p>
            <p className="mt-1 text-sm font-semibold">{k.label}</p>
            <p className="mt-0.5 text-xs text-ink-400">{k.note}</p>
          </Link>
        ))}
      </div>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold">Reservasi terakhir</h2>

        {terakhir.length === 0 ? (
          <p className="mt-4 text-sm text-ink-400">Belum ada reservasi masuk.</p>
        ) : (
          <ul className="mt-4 divide-y">
            {terakhir.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span>
                  <span className="font-semibold">{r.name}</span>
                  <span className="ml-2 text-xs text-ink-400">
                    {tanggal(r.date)} · {r.time} · {r.guests} orang
                  </span>
                </span>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-[10px] font-bold text-brand-700">{r.status}</span>
              </li>
            ))}
          </ul>
        )}

        <Link href="/admin/reservasi" className="mt-5 inline-block text-sm font-semibold text-brand-600">
          Lihat semua reservasi →
        </Link>
      </section>
    </>
  );
}
