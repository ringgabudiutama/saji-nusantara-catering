import { Clock, Facebook, Instagram, MapPin, Phone, Truck } from "lucide-react";
import type { Settings } from "@/lib/settings";
import { NAV_LINKS } from "@/lib/nav-links";
import AdminAccess from "./admin-access";

export default function Footer({ s }: { s: Settings }) {
  return (
    <footer className="mt-8 text-white" style={{ background: "var(--band)" }}>
      {/* ── Pita ajakan ─────────────────────────────────────────────── */}
      <div className="border-b border-white/10">
        <div className="wrap flex flex-col items-center gap-4 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xl font-bold sm:text-2xl">
              Lapar? Amankan meja favoritmu.
            </p>
            <p className="mt-1 text-sm text-white/50">Reservasi langsung masuk, kami konfirmasi lewat WhatsApp.</p>
          </div>
          <a href="#reservasi" className="btn-primary shrink-0">
            Pesan Meja
          </a>
        </div>
      </div>

      {/* ── Kolom informasi ─────────────────────────────────────────── */}
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <div>
          <div className="flex items-center gap-2.5">
            {s.site_logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.site_logo} alt={s.site_name} className="size-10 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="grid size-10 place-items-center rounded-full bg-brand-600 font-[family-name:var(--font-display)] text-sm font-bold">
                {s.logo_initial}
              </span>
            )}
            <p className="font-[family-name:var(--font-display)] text-lg font-bold">{s.site_name}</p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/45">{s.site_tagline}</p>

          <div className="mt-5 flex items-center gap-3">
            <a
              href={`https://instagram.com/${s.info_instagram.replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="grid size-9 place-items-center rounded-full border border-white/15 transition-colors hover:bg-brand-600 hover:border-brand-600"
            >
              <Instagram className="size-4" />
            </a>
            <a
              href={`https://wa.me/${s.info_whatsapp}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="grid size-9 place-items-center rounded-full border border-white/15 transition-colors hover:bg-brand-600 hover:border-brand-600"
            >
              <Facebook className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/40">Tautan Cepat</p>
          <ul className="mt-4 grid gap-2.5">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} className="text-sm text-white/60 transition-colors hover:text-white">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/40">Jam &amp; Layanan</p>
          <ul className="mt-4 grid gap-3 text-sm text-white/60">
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-brand-400" />
              <span>
                {s.info_hours}
                <br />
                {s.info_hours_note}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Truck className="mt-0.5 size-4 shrink-0 text-brand-400" />
              <span>
                {s.info_delivery}
                <br />
                {s.info_delivery_note}
              </span>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/40">Hubungi Kami</p>
          <ul className="mt-4 grid gap-3 text-sm text-white/60">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-400" />
              <span>
                {s.info_address}
                <br />
                {s.info_address_note}
              </span>
            </li>
            <li>
              <a href={`tel:${s.info_phone.replace(/\s/g, "")}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                <Phone className="size-4 shrink-0 text-brand-400" /> {s.info_phone}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* ── Bar bawah ────────────────────────────────────────────────── */}
      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-4 text-[11px] text-white/40">
          <p>© {new Date().getFullYear()} {s.site_name} · Seluruh hak cipta dilindungi</p>
          <AdminAccess />
        </div>
      </div>
    </footer>
  );
}