"use client";

import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS } from "@/lib/nav-links";
import { useCart } from "./cart-context";

export default function Navbar({
  siteName,
  tagline,
  initial,
  logo,
}: {
  siteName: string;
  tagline: string;
  initial: string;
  logo?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [aktif, setAktif] = useState("beranda");
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menandai tautan yang sedang dilihat, tanpa mengubah URL.
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const terlihat = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (terlihat) setAktif(terlihat.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: [0.01, 0.25, 0.5] }
    );

    NAV_LINKS.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) obs.observe(el);
    });

    return () => obs.disconnect();
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b bg-cream-50/97 backdrop-blur-md transition-shadow duration-300",
        scrolled ? "shadow-[var(--shadow-soft)]" : "border-transparent"
      )}
    >
      <div className="wrap">
        <nav className="flex items-center justify-between py-3">
          <a href="#beranda" className="flex min-w-0 items-center gap-2.5">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={siteName} className="size-10 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-600 font-[family-name:var(--font-display)] text-sm font-bold text-white">
                {initial}
              </span>
            )}
            <span className="min-w-0 leading-none">
              <span className="block truncate font-[family-name:var(--font-display)] text-base font-bold sm:text-lg">
                {siteName}
              </span>
              <span className="mt-0.5 hidden text-[9px] font-semibold tracking-[0.22em] text-brand-600 sm:block">
                {tagline}
              </span>
            </span>
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    aktif === l.id ? "text-brand-600" : "text-ink-600 hover:text-brand-600"
                  )}
                >
                  {l.label}
                  {aktif === l.id && (
                    <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-brand-600" />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="#menu"
              aria-label="Lihat keranjang"
              className="relative hidden size-10 place-items-center rounded-full border transition-colors hover:border-brand-600 hover:text-brand-600 sm:grid"
            >
              <ShoppingBag className="size-4" />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 grid size-4.5 min-w-4.5 place-items-center rounded-full bg-brand-600 px-1 text-[9px] font-bold text-white">
                  {count}
                </span>
              )}
            </a>

            <a href="#reservasi" className="btn-primary !hidden !px-6 !py-2.5 sm:!inline-flex">
              Pesan Meja
            </a>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Buka menu"
              aria-expanded={open}
              className="grid size-10 place-items-center rounded-full border lg:hidden"
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </nav>

        {open && (
          <div className="border-t py-3 lg:hidden">
            <ul className="grid gap-1">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={() => setOpen(false)}
                    className="block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-brand-50"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#reservasi"
                  onClick={() => setOpen(false)}
                  className="mt-1 flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white"
                >
                  Pesan Meja
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}