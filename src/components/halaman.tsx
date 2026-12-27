import { getSettings } from "@/lib/settings-server";
import { logoSitus } from "@/lib/foto";
import Footer from "./landing/footer";
import Navbar from "./landing/navbar";

/** Kerangka untuk halaman selain halaman depan. */
export default async function Halaman({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <>
      <Navbar nama={s.site_name} logo={logoSitus(s.site_logo)} />
      <main className="min-h-[80vh] bg-cream-100 pb-20 pt-28 sm:pt-32"><div className="wrap">{children}</div></main>
      <Footer s={s} />
    </>
  );
}
