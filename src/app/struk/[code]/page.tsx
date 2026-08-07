import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings-server";
import StrukView from "@/components/struk/struk-view";

export const dynamic = "force-dynamic";

export default async function StrukPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;

  const order = await prisma.order.findUnique({
    where: { code },
    include: { items: { select: { id: true, name: true, price: true, qty: true } } },
  });

  if (!order) notFound();

  const s = await getSettings();

  return (
    <StrukView
      order={{ ...order, createdAt: order.createdAt.toISOString() }}
      payment={{
        qrisImage: s.payment_qris_image,
        bankName: s.payment_bank_name,
        accountNumber: s.payment_account_number,
        accountHolder: s.payment_account_holder,
      }}
    />
  );
}
