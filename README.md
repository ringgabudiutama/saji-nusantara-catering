# Saji Nusantara

![Saji Nusantara](docs/gambar/sampul.jpg)

Website restoran dan katering satu halaman: menu, reservasi meja, dan pesanan. Semua tulisan, foto, dan harganya bisa diubah pemilik dari halaman admin.

**[Buka websitenya](https://saji-nusantara-catering.vercel.app)**

| | |
| --- | --- |
| **Peran** | Full-stack dan UI/UX |
| **Teknologi** | Next.js, TypeScript, Prisma, PostgreSQL, Tailwind CSS |
| **Tahun** | 2026 |

## Yang bisa dilakukan

**Pengunjung**
- Mencari dan menyaring menu, mengatur jumlah porsi, dan menyimpan keranjang di browser.
- Memesan untuk makan di tempat atau diantar. Harga dan ongkir dihitung ulang di server.
- Membayar, lalu memantau struknya sampai lunas. Status berubah sendiri.
- Reservasi meja dan mengecek pesanan lama dengan kode dan nomor HP.

**Admin**
- Mengonfirmasi pembayaran dan reservasi, lalu menghubungi pelanggan lewat WhatsApp.
- Mengatur menu, foto, harga, kontak, dan semua tulisan di halaman depan.
- Melihat dan mengunduh laporan penjualan harian.

**Mau lihat halaman adminnya?** Tekan **Coba sebagai admin** di bagian bawah website. Isinya data contoh, tanpa perlu kode, dan tidak mengubah data asli.

## Menjalankan di laptop

Butuh Node.js 20 ke atas dan PostgreSQL.

```bash
npm install
cp .env.example .env   # lalu isi DATABASE_URL, ADMIN_PASSCODE, dan ADMIN_SECRET
npx prisma db push
npm run db:seed
npm run dev
```

Buka http://localhost:3000, atau http://localhost:3000/admin untuk halaman admin.

## Susunan kode

| Letak | Isi |
| --- | --- |
| `prisma/` | Bentuk database dan isi contoh |
| `src/app/page.tsx` | Halaman depan, semua isinya dari database |
| `src/app/admin/` | Halaman admin |
| `src/app/actions.ts` | Proses simpan dan hapus |
| `src/components/` | Potongan tampilan halaman depan dan admin |
| `src/lib/contoh.ts` | Data contoh untuk mode coba admin |

## Pembuat

Ringga Budi Utama, mahasiswa D-IV Teknik Informatika Politeknik Negeri Malang.
[Portofolio](https://ringgabudiutama.vercel.app) | [LinkedIn](https://www.linkedin.com/in/ringgabudiutama) | [Email](mailto:ringgabudiutama819@gmail.com)
