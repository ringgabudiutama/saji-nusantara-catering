"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/nav-links";
import Logo from "@/components/logo";
import { useCartOpsional } from "./cart-context";

export default function Navbar({ nama, logo }: { nama: string; logo?: string }) {
  const [open, setOpen] = useState(false);
  const cart = useCartOpsional();

  return (
    <header className="tanpa-cetak fixed inset-x-0 top-3 z-50 px-3 sm:top-5">
      <nav className="kaca mx-auto max-w-[79rem] rounded-2xl py-2.5 pl-4 pr-2.5 sm:pl-6" aria-label="Menu utama">
        <div className="flex items-center justify-between gap-4">
          <Link href="/#beranda" className="shrink-0"><Logo nama={nama} gambar={logo} className="h-10 sm:h-11" /></Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="rounded-lg px-3.5 py-2 text-[15px] font-semibold hover:text-brand-600">{l.label}</Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {cart ? (
              <button type="button" onClick={() => cart.setBuka(true)} className="btn-primary relative !px-4 !py-2.5">
                <ShoppingBag className="size-[18px]" />
                <span className="hidden sm:inline">Keranjang</span>
                {cart.count > 0 && (
                  <span className="grid h-6 min-w-6 place-items-center rounded-full bg-kunyit-400 px-1.5 text-xs font-bold text-brand-900">{cart.count}</span>
                )}
                <span className="sr-only">{cart.count} barang</span>
              </button>
            ) : (
              <Link href="/#menu" className="btn-primary !px-4 !py-2.5">Pesan sekarang</Link>
            )}
            <button type="button" onClick={() => setOpen((v) => !v)} aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} className="grid size-11 place-items-center rounded-lg hover:bg-brand-50 lg:hidden">
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {open && (
          <ul className="mt-2 grid gap-1 border-t pt-2 lg:hidden">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 font-semibold hover:bg-brand-50">{l.label}</Link>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
