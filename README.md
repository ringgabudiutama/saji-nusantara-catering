# Saji Nusantara — Landing Page + Panel Admin

Satu halaman, semua bagian bisa diklik, dan seluruh isinya diatur dari panel admin.

---

## Menjalankan

```bash
npm install
copy .env.example .env      # Windows. Mac/Linux: cp .env.example .env
npx prisma db push
npm run db:seed
npm run dev
```

- Situs: http://localhost:3000
- Admin: http://localhost:3000/admin — kode akses **`admin123`** (ubah lewat `ADMIN_PASSCODE` di `.env`)

Butuh Node.js 20 ke atas. Tidak ada aset yang perlu disiapkan — semua foto memakai URL, dan admin bisa menggantinya kapan saja.

---

## Apa yang bisa diubah admin

| Halaman admin | Mengatur bagian mana di landing |
|---|---|
| **Isi halaman** | Nama restoran, tagline, seluruh teks hero, foto hidangan utama, rating, judul bagian menu, teks & foto bagian tentang, tiga angka statistik, dan seluruh data kontak |
| **Menu** | Kategori (jadi tombol filter) dan semua hidangan: nama, deskripsi, harga, foto, rating, badge favorit, sembunyikan/tampilkan, urutan |
| **Keunggulan** | Empat kartu di pita gelap — judul, keterangan, dan pilihan ikon |
| **Reservasi** | Semua pemesanan meja yang masuk dari formulir, bisa diubah statusnya dan langsung dihubungi lewat WhatsApp |

Simpan sekali, `revalidatePath("/")` jalan, landing page langsung ikut berubah. Tidak ada teks yang ditulis mati di dalam komponen.

---

## Yang bisa diklik di landing

Menu navigasi menggulir mulus ke bagiannya dan tautan yang sedang dilihat ikut menyala. Tombol hero menuju menu dan formulir reservasi. Tombol kategori menyaring kartu dengan animasi. Kartu hidangan membuka detail, ikon hati menyimpan favorit. Alamat membuka Google Maps, nomor telepon memicu panggilan, WhatsApp dan Instagram membuka tab baru. Formulir reservasi benar-benar menyimpan ke database.

---

## Struktur

```
prisma/schema.prisma      5 tabel: settings, categories, dishes, features, reservations
prisma/seed.ts            isi contoh
src/app/page.tsx          landing — membaca semuanya dari database
src/app/actions.ts        server action untuk seluruh operasi simpan/hapus
src/app/admin/            ringkasan, menu, keunggulan, reservasi, isi halaman, masuk
src/components/landing/   navbar, hero, features, menu, about, info, reserve, footer
src/components/admin/     sidebar, menu-manager, feature-manager, settings-form, reservation-list
src/lib/settings.ts       daftar kolom yang muncul otomatis di form admin
src/middleware.ts         penjaga rute /admin
```

**Menambah kolom baru di admin:** cukup tambahkan satu baris di `SETTING_FIELDS` dan nilai bawaannya di `DEFAULTS` (`src/lib/settings.ts`). Kolom isiannya muncul sendiri di halaman admin, tinggal dipakai di komponen lewat `s.nama_kunci`.

**Menambah warna:** Tailwind v4 hanya membuat utility dari token yang berakhiran angka. Tulis `--color-brand-600`, bukan `--color-brand`.

---

## Deploy ke Vercel

SQLite tidak jalan di Vercel. Ganti provider di `schema.prisma` ke `postgresql`, buat database di Vercel Storage / Neon / Supabase, isi `DATABASE_URL`, `ADMIN_PASSCODE`, dan `ADMIN_SECRET` di environment variables, lalu `npx prisma migrate deploy`. Script `build` sudah menjalankan `prisma generate`.

---

## Catatan jujur

Kode akses admin berupa satu passcode di `.env`, bukan sistem akun berbilang pengguna. Cukup untuk satu pemilik warung; kalau nanti butuh beberapa staf dengan hak berbeda, ganti ke Auth.js.

Foto diisi lewat URL, bukan unggah berkas. Kalau ingin unggah dari perangkat, sambungkan Vercel Blob atau Cloudinary di form yang sudah ada.

Tombol putar video di bagian tentang masih hiasan — belum ada pemutar video di baliknya.
