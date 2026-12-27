import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Halaman from "@/components/halaman";
import StrukView from "@/components/struk/struk-view";
import { sudahMasuk } from "@/lib/auth";
import { pesananSaya } from "@/lib/milik";
import { pembayaranContoh } from "@/lib/ongkir";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Struk pesanan", robots: { index: false } };

export default async function StrukPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!(await pesananSaya()).includes(code) && !(await sudahMasuk())) notFound();

  const [order, s] = await Promise.all([
    prisma.order.findUnique({ where: { code }, include: { items: { select: { id: true, name: true, price: true, qty: true } } } }),
    getSettings(),
  ]);
  if (!order) notFound();

  return (
    <Halaman>
      <StrukView
        order={{ ...order, proofImage: order.proofImage === "SIMULASI" ? "SIMULASI" : order.proofImage ? "ADA" : null, createdAt: order.createdAt.toISOString() }}
        payment={{ qrisImage: s.payment_qris_image, bankName: s.payment_bank_name, accountNumber: s.payment_account_number, accountHolder: s.payment_account_holder, contoh: pembayaranContoh(s) }}
      />
    </Halaman>
  );
}
