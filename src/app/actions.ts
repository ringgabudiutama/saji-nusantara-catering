"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { COOKIE, cekPasscode, sudahMasuk, tokenAdmin } from "@/lib/auth";
import { SETTING_FIELDS } from "@/lib/settings";
import { getSettings } from "@/lib/settings-server";

type Hasil = { ok: boolean; pesan: string };

async function wajibAdmin() {
  if (!(await sudahMasuk())) redirect("/admin/masuk");
}

/** Landing dan halaman admin ikut disegarkan supaya perubahan langsung terlihat. */
function segarkan() {
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

// ── Penyimpanan foto ──────────────────────────────────────────────────
// Kalau BLOB_READ_WRITE_TOKEN ada (di Vercel), foto disimpan ke Vercel Blob.
// Kalau tidak ada (dev lokal), foto ditulis ke folder public/uploads.

async function simpanFileGambar(file: File, subfolder: string): Promise<string> {
  const ext = (file.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
  const namaFile = `${subfolder}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`${subfolder}/${namaFile}`, file, { access: "public" });
    return blob.url;
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const dir = path.join(process.cwd(), "public", "uploads", subfolder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, namaFile), bytes);
  return `/uploads/${subfolder}/${namaFile}`;
}

// ── Autentikasi ────────────────────────────────────────────────────────

export async function masukAdmin(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  const passcode = String(form.get("passcode") ?? "");

  if (!cekPasscode(passcode)) {
    return { ok: false, pesan: "Kode akses salah." };
  }

  const store = await cookies();
  store.set(COOKIE, tokenAdmin(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  redirect("/admin");
}

export async function keluarAdmin() {
  const store = await cookies();
  store.delete(COOKIE);
  redirect("/admin/masuk");
}

// ── Pengaturan situs ───────────────────────────────────────────────────

export async function simpanPengaturan(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  await wajibAdmin();

  const tulis = [];

  for (const f of SETTING_FIELDS) {
    let value = String(form.get(f.key) ?? "").trim();

    if (f.type === "image") {
      const file = form.get(`${f.key}_file`) as File | null;
      if (file && file.size > 0) {
        if (!file.type.startsWith("image/")) return { ok: false, pesan: `File ${f.label} harus berupa gambar.` };
        if (file.size > 5 * 1024 * 1024) return { ok: false, pesan: `Ukuran ${f.label} maksimal 5MB.` };
        value = await simpanFileGambar(file, "pengaturan");
      }
    }

    tulis.push(
      prisma.setting.upsert({
        where: { key: f.key },
        update: { value },
        create: { key: f.key, value },
      })
    );
  }

  await prisma.$transaction(tulis);
  segarkan();
  return { ok: true, pesan: "Pengaturan tersimpan dan landing page sudah diperbarui." };
}

// ── Menu ───────────────────────────────────────────────────────────────

const menuSchema = z.object({
  name: z.string().min(2, "Nama menu minimal 2 karakter"),
  description: z.string().min(5, "Deskripsi terlalu pendek"),
  price: z.coerce.number().int().min(1000, "Harga minimal Rp1.000"),
  categoryId: z.string().min(1, "Pilih kategori"),
  rating: z.coerce.number().min(1).max(5),
  ratingCount: z.coerce.number().int().min(0),
  order: z.coerce.number().int(),
});

export async function simpanMenu(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  await wajibAdmin();

  const parsed = menuSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return { ok: false, pesan: parsed.error.issues[0].message };
  }

  const fileBaru = form.get("imageFile") as File | null;
  let image = String(form.get("currentImage") ?? "");

  if (fileBaru && fileBaru.size > 0) {
    if (!fileBaru.type.startsWith("image/")) return { ok: false, pesan: "File foto menu harus berupa gambar." };
    if (fileBaru.size > 5 * 1024 * 1024) return { ok: false, pesan: "Ukuran foto menu maksimal 5MB." };
    image = await simpanFileGambar(fileBaru, "menu");
  }

  if (!image) return { ok: false, pesan: "Unggah foto menu dulu." };

  const data = { ...parsed.data, image, isPopular: form.get("isPopular") === "on", isAvailable: form.get("isAvailable") === "on" };

  const id = String(form.get("id") ?? "");
  if (id) {
    await prisma.dish.update({ where: { id }, data });
  } else {
    await prisma.dish.create({ data });
  }

  segarkan();
  return { ok: true, pesan: id ? "Menu diperbarui." : "Menu baru ditambahkan." };
}

export async function hapusMenu(id: string) {
  await wajibAdmin();
  await prisma.dish.delete({ where: { id } });
  segarkan();
}

// ── Kategori ───────────────────────────────────────────────────────────

export async function simpanKategori(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  await wajibAdmin();

  const name = String(form.get("name") ?? "").trim();
  if (name.length < 2) return { ok: false, pesan: "Nama kategori terlalu pendek." };

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const sudahAda = await prisma.category.findUnique({ where: { slug } });
  if (sudahAda) return { ok: false, pesan: "Kategori itu sudah ada." };

  const jumlah = await prisma.category.count();
  await prisma.category.create({ data: { name, slug, order: jumlah } });

  segarkan();
  return { ok: true, pesan: "Kategori ditambahkan." };
}

export async function hapusKategori(id: string) {
  await wajibAdmin();
  await prisma.category.delete({ where: { id } });
  segarkan();
}

// ── Kartu keunggulan ───────────────────────────────────────────────────

export async function simpanFitur(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  await wajibAdmin();

  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const icon = String(form.get("icon") ?? "leaf");
  const order = Number(form.get("order") ?? 0);

  if (title.length < 2 || description.length < 5) {
    return { ok: false, pesan: "Judul dan keterangan wajib diisi." };
  }

  const id = String(form.get("id") ?? "");
  const data = { title, description, icon, order };

  if (id) await prisma.feature.update({ where: { id }, data });
  else await prisma.feature.create({ data });

  segarkan();
  return { ok: true, pesan: id ? "Keunggulan diperbarui." : "Keunggulan ditambahkan." };
}

export async function hapusFitur(id: string) {
  await wajibAdmin();
  await prisma.feature.delete({ where: { id } });
  segarkan();
}

// ── Reservasi ──────────────────────────────────────────────────────────

const reservasiSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter"),
  phone: z.string().regex(/^(\+62|62|0)8[1-9][0-9]{6,11}$/, "Nomor HP Indonesia belum benar"),
  date: z.string().min(1, "Pilih tanggal"),
  time: z.string().min(1, "Pilih jam"),
  guests: z.coerce.number().int().min(1, "Minimal 1 orang").max(500, "Untuk di atas 500 orang, hubungi kami langsung"),
  note: z.string().max(300).optional(),
});

export async function buatReservasi(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  const parsed = reservasiSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return { ok: false, pesan: parsed.error.issues[0].message };
  }

  if (new Date(parsed.data.date) < new Date(new Date().toDateString())) {
    return { ok: false, pesan: "Tanggal reservasi sudah lewat." };
  }

  await prisma.reservation.create({ data: parsed.data });
  revalidatePath("/admin/reservasi");

  return { ok: true, pesan: "Reservasi masuk. Kami hubungi untuk konfirmasi dalam 1 jam kerja." };
}

export async function ubahStatusReservasi(id: string, status: string) {
  await wajibAdmin();
  await prisma.reservation.update({ where: { id }, data: { status } });
  revalidatePath("/admin/reservasi");
}

// ── Pesanan online (keranjang + pembayaran + antar/di tempat) ───────────

function buatKodePesanan() {
  const waktu = Date.now().toString(36).toUpperCase().slice(-5);
  const acak = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `ORD-${waktu}${acak}`;
}

const itemPesananSchema = z.object({
  name: z.string().min(1),
  price: z.coerce.number().int().min(0),
  qty: z.coerce.number().int().min(1).max(50),
});

const pesananSchema = z
  .object({
    name: z.string().min(3, "Nama minimal 3 karakter"),
    phone: z.string().regex(/^(\+62|62|0)8[1-9][0-9]{6,11}$/, "Nomor HP Indonesia belum benar"),
    note: z.string().max(300).optional(),
    paymentMethod: z.enum(["QRIS", "TRANSFER"]),
    orderType: z.enum(["DINE_IN", "DELIVERY"]),
    address: z.string().max(300).optional(),
    items: z.array(itemPesananSchema).min(1, "Keranjang masih kosong"),
  })
  .refine((d) => d.orderType !== "DELIVERY" || (d.address && d.address.trim().length >= 8), {
    message: "Alamat lengkap wajib diisi untuk pengantaran",
    path: ["address"],
  });

export type PesananPayload = z.infer<typeof pesananSchema>;

export async function buatPesanan(payload: PesananPayload): Promise<Hasil & { code?: string }> {
  const parsed = pesananSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, pesan: parsed.error.issues[0].message };
  }

  const subtotal = parsed.data.items.reduce((s, i) => s + i.price * i.qty, 0);
  const s = await getSettings();
  const ongkir = parsed.data.orderType === "DELIVERY" ? Number(s.payment_ongkir || 0) : 0;
  const total = subtotal + ongkir;
  const code = buatKodePesanan();

  await prisma.order.create({
    data: {
      code,
      name: parsed.data.name,
      phone: parsed.data.phone,
      note: parsed.data.note || null,
      orderType: parsed.data.orderType,
      address: parsed.data.orderType === "DELIVERY" ? parsed.data.address ?? null : null,
      paymentMethod: parsed.data.paymentMethod,
      total,
      items: {
        create: parsed.data.items.map((i) => ({ name: i.name, price: i.price, qty: i.qty })),
      },
    },
  });

  revalidatePath("/admin/pesanan");
  return { ok: true, pesan: "Pesanan dibuat.", code };
}

export async function unggahBuktiTransfer(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  const orderId = String(form.get("orderId") ?? "");
  const file = form.get("bukti") as File | null;

  if (!orderId) return { ok: false, pesan: "Pesanan tidak ditemukan." };
  if (!file || file.size === 0) return { ok: false, pesan: "Pilih foto bukti transfer dulu." };
  if (!file.type.startsWith("image/")) return { ok: false, pesan: "File harus berupa gambar." };
  if (file.size > 5 * 1024 * 1024) return { ok: false, pesan: "Ukuran gambar maksimal 5MB." };

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return { ok: false, pesan: "Pesanan tidak ditemukan." };

  const proofImage = await simpanFileGambar(file, "bukti");

  await prisma.order.update({
    where: { id: orderId },
    data: { proofImage, status: "MENUNGGU_KONFIRMASI" },
  });

  revalidatePath(`/struk/${order.code}`);
  revalidatePath("/admin/pesanan");
  return { ok: true, pesan: "Bukti transfer terkirim. Menunggu konfirmasi admin, ya." };
}

export async function ubahStatusPesanan(id: string, status: string, handledBy?: string) {
  await wajibAdmin();
  const order = await prisma.order.update({
    where: { id },
    data: { status, ...(handledBy ? { handledBy } : {}) },
  });
  revalidatePath("/admin/pesanan");
  revalidatePath(`/struk/${order.code}`);
}
