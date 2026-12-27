import { sudahMasuk } from "@/lib/auth";
import { pesananSaya } from "@/lib/milik";
import { prisma } from "@/lib/prisma";

/** Foto bukti bayar hanya bisa dibuka admin dan pembelinya sendiri. */
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!(await sudahMasuk()) && !(await pesananSaya()).includes(code)) return new Response("Tidak ditemukan", { status: 404 });

  const foto = (await prisma.order.findUnique({ where: { code }, select: { proofImage: true } }))?.proofImage ?? "";
  if (foto.startsWith("https://")) return Response.redirect(foto);
  const m = foto.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!m) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(new Uint8Array(Buffer.from(m[2], "base64")), {
    headers: { "Content-Type": m[1], "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff" },
  });
}
