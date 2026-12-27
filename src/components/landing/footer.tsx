import Link from "next/link";
import { Clock, Instagram, KeyRound, MapPin, MessageCircle, Phone } from "lucide-react";
import { masukCoba } from "@/app/actions";
import Logo from "@/components/logo";
import { NOMOR_CONTOH } from "@/lib/const";
import { logoSitus } from "@/lib/foto";
import { NAV_LINKS } from "@/lib/nav-links";
import type { Settings } from "@/lib/settings";

export default function Footer({ s }: { s: Settings }) {
  const ig = s.info_instagram.replace("@", "");
  return (
    <footer className="tanpa-cetak bg-[var(--band)] text-[#dcc6c4]">
      <div className="wrap grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.3fr_1.3fr]">
        <div>
          <Logo nama={s.site_name} gambar={logoSitus(s.site_logo)} putih className="h-14" />
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed">{s.about_body}</p>
        </div>

        <div>
          <b className="text-white">Halaman</b>
          <ul className="mt-4 grid gap-2.5 text-[15px]">
            {NAV_LINKS.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-white">{l.label}</Link></li>)}
          </ul>
        </div>

        <div>
          <b className="text-white">Kontak</b>
          <ul className="mt-4 grid gap-3 text-[15px]">
            <li className="flex gap-2.5"><Phone className="mt-1 size-4 shrink-0" /><a href={`tel:${s.info_phone.replace(/\s/g, "")}`} className="hover:text-white">{s.info_phone}</a></li>
            {s.info_whatsapp !== NOMOR_CONTOH && <li className="flex gap-2.5"><MessageCircle className="mt-1 size-4 shrink-0" /><a href={`https://wa.me/${s.info_whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-white">WhatsApp</a></li>}
            {ig && ig !== "sajinusantara" && <li className="flex gap-2.5"><Instagram className="mt-1 size-4 shrink-0" /><a href={`https://instagram.com/${ig}`} target="_blank" rel="noreferrer" className="hover:text-white">@{ig}</a></li>}
            <li className="flex gap-2.5"><MapPin className="mt-1 size-4 shrink-0" /><a href={`https://maps.google.com/?q=${encodeURIComponent(`${s.info_address} ${s.info_address_note}`)}`} target="_blank" rel="noreferrer" className="hover:text-white">{s.info_address}, {s.info_address_note}</a></li>
            <li className="flex gap-2.5"><Clock className="mt-1 size-4 shrink-0" />{s.info_hours}, {s.info_hours_note}</li>
          </ul>
        </div>

        <div>
          <b className="text-white">Lihat sisi pemilik</b>
          <p className="mt-4 text-[15px] leading-relaxed">Buka halaman admin dengan data contoh, tanpa kode.</p>
          <form action={masukCoba}><button className="btn-kunyit mt-4 !py-2.5 !text-sm"><KeyRound className="size-4" /> Coba sebagai admin</button></form>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap justify-between gap-x-6 gap-y-2 py-5 text-sm">
          <p>Restoran contoh, dibuat oleh <a href="https://ringgabudiutama.vercel.app" className="font-semibold text-white underline underline-offset-4">Ringga Budi Utama</a> untuk portofolio.</p>
          <Link href="/admin/masuk" className="hover:text-white">Masuk pemilik</Link>
        </div>
      </div>
    </footer>
  );
}
