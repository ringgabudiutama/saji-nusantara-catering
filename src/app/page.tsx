import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings-server";
import Navbar from "@/components/landing/navbar";
import Hero from "@/components/landing/hero";
import Features from "@/components/landing/features";
import MenuSection from "@/components/landing/menu-section";
import About from "@/components/landing/about";
import InfoStrip from "@/components/landing/info-strip";
import Reserve from "@/components/landing/reserve";
import Footer from "@/components/landing/footer";
import { CartProvider } from "@/components/landing/cart-context";
import FloatingCart from "@/components/landing/floating-cart";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [s, features, dishes, categories] = await Promise.all([
    getSettings(),
    prisma.feature.findMany({ orderBy: { order: "asc" }, take: 4 }),
    prisma.dish.findMany({
      where: { isAvailable: true },
      include: { category: { select: { id: true, name: true } } },
      orderBy: [{ isPopular: "desc" }, { order: "asc" }],
    }),
    prisma.category.findMany({ orderBy: { order: "asc" } }),
  ]);

  return (
    <CartProvider>
      <Navbar siteName={s.site_name} tagline={s.site_tagline} initial={s.logo_initial} logo={s.site_logo} />

      <main>
        <Hero s={s} />
        <Features items={features} />
        <MenuSection
          eyebrow={s.menu_eyebrow}
          title={s.menu_title}
          dishes={dishes}
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        />
        <About s={s} />
        <InfoStrip s={s} />
        <Reserve whatsapp={s.info_whatsapp} />
      </main>

      <Footer s={s} />
      <FloatingCart ongkir={Number(s.payment_ongkir || 0)} />
    </CartProvider>
  );
}