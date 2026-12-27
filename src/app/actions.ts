"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { COOKIE, cekPasscode, passcodeTerpasang, peran, tokenAdmin, tokenCoba } from "@/lib/auth";
import { COOKIE_COBA, JAM_BUKA, JAM_TERAKHIR, PESAN_COBA } from "@/lib/const";
import { COOKIE_UBAH, ubahanCoba } from "@/lib/data-admin";
import { pesananSaya, reservasiSaya, tandaiPesanan, tandaiReservasi } from "@/lib/milik";
import { hariIniWib } from "@/lib/waktu";
import { SETTING_FIELDS } from "@/lib/settings";
import { getSettings } from "@/lib/settings-server";
import { hitungOngkir, pembayaranContoh } from "@/lib/ongkir";

type Hasil = { ok: boolean; pesan: string };

const COBA: Hasil = { ok: false, pesan: PESAN_COBA };

/** Mengembalikan true kalau yang masuk hanya mode coba, jadi tidak boleh menyimpan apa pun. */
async function hanyaCoba() {
  const p = await peran();
  if (!p) redirect("/admin/masuk");
  return p === "coba";
}


function segarkan() {
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}



const MAKS_GAMBAR = 900 * 1024;

/** Pakai Vercel Blob kalau tersambung. Kalau tidak, gambar yang sudah dikecilkan browser disimpan di database. */
async function simpanFileGambar(file: File, subfolder: string): Promise<string> {
  const jenis = ["image/jpeg", "image/png", "image/webp"].includes(file.type) ? file.type : null;
  if (!jenis) throw new Error("Pakai foto JPG, PNG, atau WebP.");

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`${subfolder}/${Date.now()}.${jenis.split("/")[1]}`, file, { access: "public", addRandomSuffix: true });
    return blob.url;
  }

  if (file.size > MAKS_GAMBAR) throw new Error("Fotonya terlalu besar. Coba foto lain yang di bawah 900 KB.");
  return `data:${jenis};base64,${Buffer.from(await file.arrayBuffer()).toString("base64")}`;
}

async function cobaSimpanGambar(file: File, subfolder: string): Promise<{ url: string } | { gagal: string }> {
  try {
    return { url: await simpanFileGambar(file, subfolder) };
  } catch (e) {
    return { gagal: e instanceof Error ? e.message : "Foto gagal disimpan." };
  }
}


export async function masukAdmin(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  const passcode = String(form.get("passcode") ?? "");

  if (!passcodeTerpasang()) {
    return { ok: false, pesan: "ADMIN_PASSCODE belum diisi di pengaturan server." };
  }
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

/** Siapa pun boleh melihat isi halaman admin dengan data contoh, tanpa kode. */
export async function masukCoba(form: FormData) {
  const tujuan = String(form.get("tujuan") ?? "/admin");
  const store = await cookies();
  store.delete(COOKIE);
  store.set(COOKIE_COBA, tokenCoba(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 2,
  });
  redirect(["/admin", "/admin/pesanan", "/admin/reservasi"].includes(tujuan) ? tujuan : "/admin");
}

export async function keluarAdmin() {
  const store = await cookies();
  const coba = (await peran()) === "coba";
  store.delete(COOKIE);
  store.delete(COOKIE_COBA);
  store.delete(COOKIE_UBAH);
  redirect(coba ? "/" : "/admin/masuk");
}



export async function simpanPengaturan(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  if (await hanyaCoba()) return COBA;

  const tulis = [];

  for (const f of SETTING_FIELDS) {
    let value = String(form.get(f.key) ?? "").trim();

    if (f.type === "image") {
      const file = form.get(`${f.key}_file`) as File | null;
      if (file && file.size > 0) {
        const hasil = await cobaSimpanGambar(file, "pengaturan");
        if ("gagal" in hasil) return { ok: false, pesan: `${f.label}: ${hasil.gagal}` };
        value = hasil.url;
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
  order: z.coerce.number().int(),
});

export async function simpanMenu(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  if (await hanyaCoba()) return COBA;

  const parsed = menuSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return { ok: false, pesan: parsed.error.issues[0].message };
  }

  const fileBaru = form.get("imageFile") as File | null;
  let image = String(form.get("currentImage") ?? "");

  if (fileBaru && fileBaru.size > 0) {
    const hasil = await cobaSimpanGambar(fileBaru, "menu");
    if ("gagal" in hasil) return { ok: false, pesan: hasil.gagal };
    image = hasil.url;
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

export async function hapusMenu(id: string): Promise<Hasil> {
  if (await hanyaCoba()) return COBA;
  await prisma.dish.delete({ where: { id } });
  segarkan();
  return { ok: true, pesan: "Menu dihapus." };
}



export async function simpanKategori(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  if (await hanyaCoba()) return COBA;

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

export async function hapusKategori(id: string): Promise<Hasil> {
  if (await hanyaCoba()) return COBA;
  await prisma.category.delete({ where: { id } });
  segarkan();
  return { ok: true, pesan: "Kategori dihapus." };
}


export async function simpanFitur(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  if (await hanyaCoba()) return COBA;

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

export async function hapusFitur(id: string): Promise<Hasil> {
  if (await hanyaCoba()) return COBA;
  await prisma.feature.delete({ where: { id } });
  segarkan();
  return { ok: true, pesan: "Kartu dihapus." };
}

// ── Reservasi ──────────────────────────────────────────────────────────

const noHp = z.string().regex(/^(\+62|62|0)8[1-9][0-9]{6,11}$/, "Nomor HP belum benar. Contoh: 081234567890");

const reservasiSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 huruf").max(80, "Nama terlalu panjang"),
  phone: noHp,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Pilih jam"),
  guests: z.coerce.number().int().min(1, "Minimal 1 orang").max(100, "Untuk lebih dari 100 orang, pilih paket prasmanan"),
  note: z.string().max(300, "Catatan maksimal 300 huruf").optional(),
});

export async function buatReservasi(_prev: (Hasil & { id?: string }) | null, form: FormData): Promise<Hasil & { id?: string }> {
  const parsed = reservasiSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, pesan: parsed.error.issues[0].message };

  const { date, time } = parsed.data;
  if (date < hariIniWib()) return { ok: false, pesan: "Tanggalnya sudah lewat. Pilih hari ini atau sesudahnya." };
  if (date > hariIniWib(90)) return { ok: false, pesan: "Reservasi paling jauh 90 hari dari sekarang." };
  if (time < JAM_BUKA || time > JAM_TERAKHIR) return { ok: false, pesan: "Kami menerima tamu jam 09.00 sampai 21.00." };

  const baru = await prisma.reservation.create({ data: { ...parsed.data, note: parsed.data.note || null } });
  await tandaiReservasi(baru.id);
  revalidatePath("/admin/reservasi");
  return { ok: true, pesan: "Reservasi terkirim.", id: baru.id };
}

const STATUS_RESERVASI = ["BARU", "DIKONFIRMASI", "SELESAI", "DIBATALKAN"];
const STATUS_PESANAN = ["MENUNGGU_BAYAR", "MENUNGGU_KONFIRMASI", "LUNAS", "DIBATALKAN"];

async function simpanUbahanCoba(id: string, status: string) {
  const ubah = { ...(await ubahanCoba()), [id]: status };
  (await cookies()).set(COOKIE_UBAH, JSON.stringify(ubah), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 2 });
}

export async function ubahStatusReservasi(id: string, status: string): Promise<Hasil> {
  if (!STATUS_RESERVASI.includes(status)) return { ok: false, pesan: "Status tidak dikenal." };
  if (await hanyaCoba()) {
    if (id.startsWith("contoh-")) await simpanUbahanCoba(id, status);
    else if ((await reservasiSaya()).includes(id)) await prisma.reservation.update({ where: { id }, data: { status } });
    else return COBA;
  } else {
    await prisma.reservation.update({ where: { id }, data: { status } });
  }
  revalidatePath("/admin", "layout");
  revalidatePath(`/reservasi/${id}`);
  return { ok: true, pesan: "Status reservasi diubah." };
}

// ── Pesanan ────────────────────────────────────────────────────────────

const buatKodePesanan = () => {
  const huruf = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return `SN-${Array.from(randomBytes(8), (b) => huruf[b % huruf.length]).join("")}`;
};

const pesananSchema = z
  .object({
    name: z.string().trim().min(3, "Nama minimal 3 huruf").max(80, "Nama terlalu panjang"),
    phone: noHp,
    note: z.string().max(300, "Catatan maksimal 300 huruf").optional(),
    paymentMethod: z.enum(["QRIS", "TRANSFER"]),
    orderType: z.enum(["DINE_IN", "DELIVERY"]),
    address: z.string().max(300, "Alamat terlalu panjang").optional(),
    items: z
      .array(z.object({ dishId: z.string().min(1), qty: z.coerce.number().int().min(1).max(500) }))
      .min(1, "Keranjang masih kosong")
      .max(40, "Terlalu banyak jenis menu"),
  })
  .refine((d) => d.orderType !== "DELIVERY" || (d.address && d.address.trim().length >= 8), {
    message: "Isi alamat lengkap untuk pengantaran",
    path: ["address"],
  });

export type PesananPayload = z.input<typeof pesananSchema>;

export async function buatPesanan(payload: PesananPayload): Promise<Hasil & { code?: string }> {
  const parsed = pesananSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, pesan: parsed.error.issues[0].message };
  const d = parsed.data;

  // Harga selalu diambil dari database, bukan dari browser pembeli.
  const [menu, s] = await Promise.all([
    prisma.dish.findMany({ where: { id: { in: d.items.map((i) => i.dishId) }, isAvailable: true } }),
    getSettings(),
  ]);
  const items = d.items.flatMap((i) => {
    const m = menu.find((x) => x.id === i.dishId);
    return m ? [{ name: m.name, price: m.price, qty: i.qty }] : [];
  });
  if (items.length !== d.items.length) {
    return { ok: false, pesan: "Ada menu yang sudah tidak tersedia. Muat ulang halaman, lalu coba lagi." };
  }

  const subtotal = items.reduce((t, i) => t + i.price * i.qty, 0);
  const ongkir = d.orderType === "DELIVERY" ? hitungOngkir(subtotal, s) : 0;
  const code = buatKodePesanan();

  await prisma.order.create({
    data: {
      code,
      name: d.name,
      phone: d.phone,
      note: d.note || null,
      orderType: d.orderType,
      address: d.orderType === "DELIVERY" ? d.address?.trim() : null,
      paymentMethod: d.paymentMethod,
      total: subtotal + ongkir,
      items: { create: items },
    },
  });

  await tandaiPesanan(code);
  revalidatePath("/admin/pesanan");
  return { ok: true, pesan: "Pesanan dibuat.", code };
}

export async function cariPesanan(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  const code = String(form.get("code") ?? "").trim().toUpperCase();
  const phone = String(form.get("phone") ?? "").replace(/\D/g, "").replace(/^62/, "0");
  const order = code ? await prisma.order.findUnique({ where: { code } }) : null;

  if (!order || order.phone.replace(/\D/g, "").replace(/^62/, "0") !== phone) {
    return { ok: false, pesan: "Tidak ketemu. Cek lagi kode pesanan dan nomor HP-nya." };
  }
  await tandaiPesanan(order.code);
  redirect(`/struk/${order.code}`);
}

async function tandaiDibayar(code: string, proofImage: string): Promise<Hasil> {
  if (!(await pesananSaya()).includes(code)) return { ok: false, pesan: "Pesanan ini tidak dibuat dari browser ini." };
  const hasil = await prisma.order.updateMany({
    where: { code, status: "MENUNGGU_BAYAR" },
    data: { proofImage, status: "MENUNGGU_KONFIRMASI" },
  });
  revalidatePath(`/struk/${code}`);
  revalidatePath("/admin/pesanan");
  return hasil.count ? { ok: true, pesan: "Pembayaran terkirim. Tinggal menunggu admin." } : { ok: false, pesan: "Pesanan ini sudah dibayar." };
}

export async function unggahBuktiTransfer(_prev: Hasil | null, form: FormData): Promise<Hasil> {
  const code = String(form.get("code") ?? "");
  const file = form.get("bukti") as File | null;
  if (!file || file.size === 0) return { ok: false, pesan: "Pilih foto bukti pembayaran dulu." };
  const hasil = await cobaSimpanGambar(file, "bukti");
  if ("gagal" in hasil) return { ok: false, pesan: hasil.gagal };
  return tandaiDibayar(code, hasil.url);
}

/** Hanya untuk situs contoh: tanpa QRIS dan rekening sungguhan, pembayaran cukup disimulasikan. */
export async function simulasiBayar(code: string): Promise<Hasil> {
  if (!pembayaranContoh(await getSettings())) return { ok: false, pesan: "Pembayaran sungguhan sudah aktif." };
  return tandaiDibayar(code, "SIMULASI");
}

export async function ubahStatusPesanan(id: string, status: string, handledBy?: string): Promise<Hasil> {
  if (!STATUS_PESANAN.includes(status)) return { ok: false, pesan: "Status tidak dikenal." };
  const coba = await hanyaCoba();
  if (coba && id.startsWith("contoh-")) {
    await simpanUbahanCoba(id, status);
  } else {
    if (coba && !(await prisma.order.count({ where: { id, code: { in: await pesananSaya() } } }))) return COBA;
    const order = await prisma.order.update({ where: { id }, data: { status, ...(handledBy ? { handledBy } : {}) } });
    revalidatePath(`/struk/${order.code}`);
  }
  revalidatePath("/admin", "layout");
  return { ok: true, pesan: "Status pesanan diubah." };
}
