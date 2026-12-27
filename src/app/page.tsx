import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings-server";
import { fotoMenu, logoSitus } from "@/lib/foto";
import { batasGratis } from "@/lib/ongkir";
import { CartProvider } from "@/components/landing/cart-context";
import FloatingCart from "@/components/landing/floating-cart";
import Features from "@/components/landing/features";
import Footer from "@/components/landing/footer";
import Hero from "@/components/landing/hero";
import Katering from "@/components/landing/katering";
import MenuSection from "@/components/landing/menu-section";
import Navbar from "@/components/landing/navbar";
import Reserve from "@/components/landing/reserve";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [s, features, rows, categories] = await Promise.all([
    getSettings(),
    prisma.feature.findMany({ orderBy: { order: "asc" }, take: 4 }),
    prisma.dish.findMany({
      where: { isAvailable: true },
      select: { id: true, name: true, description: true, price: true, image: true, isPopular: true, category: { select: { id: true, name: true } } },
      orderBy: [{ isPopular: "desc" }, { order: "asc" }],
    }),
    prisma.category.findMany({ where: { dishes: { some: { isAvailable: true } } }, orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);

  const dishes = rows.map((d) => ({ ...d, image: fotoMenu(d.image), description: d.description.replace("mengarasmel", "mengaramel") }));
  const paket = dishes.filter((d) => d.category.name === "Prasmanan").map((d) => d.price);

  return (
    <CartProvider menu={dishes}>
      <Navbar nama={s.site_name} logo={logoSitus(s.site_logo)} />
      <main>
        <Hero s={s} />
        <Features items={features} />
        <MenuSection title={s.menu_title} dishes={dishes} categories={categories} />
        <Katering gratisMin={batasGratis(s)} mulai={paket.length ? Math.min(...paket) : null} />
        <Reserve s={s} />
      </main>
      <Footer s={s} />
      <FloatingCart ongkir={Number(s.payment_ongkir || 0)} gratisMin={batasGratis(s)} />
    </CartProvider>
  );
}
