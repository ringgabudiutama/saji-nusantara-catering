/**
 * Sumber tunggal untuk seluruh teks, angka, dan foto landing page.
 * Kunci yang ada di sini otomatis muncul sebagai kolom isian di /admin/pengaturan.
 */
export const SETTING_FIELDS = [
  { key: "site_name", label: "Nama restoran", group: "Identitas", type: "text" },
  { key: "site_tagline", label: "Tagline di bawah logo", group: "Identitas", type: "text" },
  { key: "logo_initial", label: "Inisial logo (dipakai kalau logo gambar kosong)", group: "Identitas", type: "text" },
  { key: "site_logo", label: "Logo (gambar, opsional)", group: "Identitas", type: "image" },

  { key: "hero_eyebrow", label: "Teks kecil di atas judul", group: "Hero", type: "text" },
  { key: "hero_title_top", label: "Judul baris 1", group: "Hero", type: "text" },
  { key: "hero_title_accent", label: "Judul baris 2 (merah)", group: "Hero", type: "text" },
  { key: "hero_subtitle", label: "Kalimat pendukung", group: "Hero", type: "textarea" },
  { key: "hero_image", label: "URL foto hidangan utama", group: "Hero", type: "image" },
  { key: "hero_rating", label: "Nilai rating", group: "Hero", type: "text" },
  { key: "hero_rating_note", label: "Keterangan rating", group: "Hero", type: "text" },

  { key: "menu_eyebrow", label: "Teks kecil bagian menu", group: "Menu", type: "text" },
  { key: "menu_title", label: "Judul bagian menu", group: "Menu", type: "text" },

  { key: "about_eyebrow", label: "Teks kecil bagian tentang", group: "Tentang", type: "text" },
  { key: "about_title", label: "Judul bagian tentang", group: "Tentang", type: "text" },
  { key: "about_body", label: "Paragraf tentang", group: "Tentang", type: "textarea" },
  { key: "about_tagline", label: "Kalimat penutup miring", group: "Tentang", type: "text" },
  { key: "about_image", label: "URL foto suasana", group: "Tentang", type: "image" },

  { key: "stat1_value", label: "Statistik 1 — angka", group: "Statistik", type: "text" },
  { key: "stat1_label", label: "Statistik 1 — keterangan", group: "Statistik", type: "text" },
  { key: "stat2_value", label: "Statistik 2 — angka", group: "Statistik", type: "text" },
  { key: "stat2_label", label: "Statistik 2 — keterangan", group: "Statistik", type: "text" },
  { key: "stat3_value", label: "Statistik 3 — angka", group: "Statistik", type: "text" },
  { key: "stat3_label", label: "Statistik 3 — keterangan", group: "Statistik", type: "text" },

  { key: "info_delivery", label: "Info pengiriman", group: "Kontak", type: "text" },
  { key: "info_delivery_note", label: "Keterangan pengiriman", group: "Kontak", type: "text" },
  { key: "info_hours", label: "Hari buka", group: "Kontak", type: "text" },
  { key: "info_hours_note", label: "Jam buka", group: "Kontak", type: "text" },
  { key: "info_address", label: "Alamat baris 1", group: "Kontak", type: "text" },
  { key: "info_address_note", label: "Alamat baris 2", group: "Kontak", type: "text" },
  { key: "info_phone", label: "Nomor telepon", group: "Kontak", type: "text" },
  { key: "info_whatsapp", label: "Nomor WhatsApp (62…)", group: "Kontak", type: "text" },
  { key: "info_instagram", label: "Instagram", group: "Kontak", type: "text" },

  { key: "payment_qris_image", label: "Gambar kode QRIS", group: "Pembayaran", type: "image" },
  { key: "payment_bank_name", label: "Nama bank", group: "Pembayaran", type: "text" },
  { key: "payment_account_number", label: "Nomor rekening", group: "Pembayaran", type: "text" },
  { key: "payment_account_holder", label: "Atas nama rekening", group: "Pembayaran", type: "text" },
  { key: "payment_ongkir", label: "Estimasi ongkir sekali antar (rupiah)", group: "Pembayaran", type: "text" },
] as const;

export const DEFAULTS: Record<string, string> = {
  site_name: "Saji Nusantara",
  site_tagline: "RESTORAN & CATERING",
  logo_initial: "SN",
  site_logo: "",

  hero_eyebrow: "RASA JUJUR · TANPA PENYEDAP",
  hero_title_top: "Masakan Rumah",
  hero_title_accent: "Dimasak Hari Ini",
  hero_subtitle:
    "Bumbu diulek pagi hari, santan diperas sendiri, dan tidak ada satu pun menu yang menginap semalam.",
  hero_image:
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=80",
  hero_rating: "4.9/5",
  hero_rating_note: "Dari 1.200+ pelanggan",

  menu_eyebrow: "PALING DICARI",
  menu_title: "Menu Andalan Dapur Kami",

  about_eyebrow: "TENTANG KAMI",
  about_title: "Tempat Rasa dan Cerita Bertemu di Satu Meja",
  about_body:
    "Berawal dari dapur rumah di Jombang tahun 2009, resepnya tidak pernah berubah. Yang bertambah hanya jumlah tungku dan jumlah orang yang menunggu di ujung meja.",
  about_tagline: "Masak. Sajikan. Ulangi.",
  about_image:
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",

  stat1_value: "17+",
  stat1_label: "Tahun melayani",
  stat2_value: "60+",
  stat2_label: "Menu tersedia",
  stat3_value: "98%",
  stat3_label: "Tepat waktu",

  info_delivery: "Gratis Antar",
  info_delivery_note: "Pesanan di atas Rp300.000",
  info_hours: "Senin – Minggu",
  info_hours_note: "09.00 – 22.00 WIB",
  info_address: "Jl. Soekarno Hatta No. 88",
  info_address_note: "Lowokwaru, Malang",
  info_phone: "0341 550 880",
  info_whatsapp: "6281234567890",
  info_instagram: "@sajinusantara",

  payment_qris_image: "",
  payment_bank_name: "BCA",
  payment_account_number: "1234567890",
  payment_account_holder: "Saji Nusantara",
  payment_ongkir: "10000",
};

export type Settings = Record<string, string>;