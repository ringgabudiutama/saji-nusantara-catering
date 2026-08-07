"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { keluarAdmin } from "@/app/actions";

const LINKS = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/admin/pesanan", label: "Pesanan", icon: ShoppingBag },
  { href: "/admin/laporan", label: "Laporan Harian", icon: FileText },
  { href: "/admin/fitur", label: "Keunggulan", icon: Sparkles },
  { href: "/admin/reservasi", label: "Reservasi", icon: CalendarCheck },
  { href: "/admin/pengaturan", label: "Isi halaman", icon: Settings },
];

export default function Sidebar() {
  const path = usePathname();
  const [buka, setBuka] = useState(false);

  const isiNav = (
    <>
      <nav className="grid gap-1">
        {LINKS.map((l) => {
          const aktif = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setBuka(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                aktif ? "bg-brand-600 text-white" : "hover:bg-brand-50"
              )}
            >
              <l.icon className="size-4 shrink-0" />
              {l.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 grid gap-1 border-t pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-brand-50"
        >
          <ExternalLink className="size-4 shrink-0" /> Lihat situs
        </Link>

        <form action={keluarAdmin}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-brand-600 hover:bg-brand-50"
          >
            <LogOut className="size-4 shrink-0" /> Keluar
          </button>
        </form>
      </div>
    </>
  );

  return (
    <aside className="lg:sticky lg:top-6 lg:h-fit">
      {/* Mobile: bar ringkas + tombol titik tiga */}
      <div className="card flex items-center justify-between p-3 lg:hidden">
        <p className="px-2 text-xs font-bold uppercase tracking-[0.2em] text-ink-400">Panel Admin</p>
        <button
          type="button"
          onClick={() => setBuka((v) => !v)}
          aria-label="Buka menu admin"
          aria-expanded={buka}
          className="grid size-9 place-items-center rounded-full border"
        >
          {buka ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {buka && (
        <div className="card mt-2 p-3 lg:hidden">
          {isiNav}
        </div>
      )}

      {/* Desktop: sidebar penuh selalu terlihat */}
      <div className="card hidden p-4 lg:block">
        <p className="px-3 pb-3 pt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-400">
          Panel Admin
        </p>
        {isiNav}
      </div>
    </aside>
  );
}
