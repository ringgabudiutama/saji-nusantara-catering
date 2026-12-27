import { PrismaClient } from "@prisma/client";
import { DEFAULTS } from "../src/lib/settings";

const prisma = new PrismaClient();

async function main() {
  await prisma.dish.deleteMany();
  await prisma.category.deleteMany();
  await prisma.feature.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.setting.deleteMany();

  
  await prisma.$transaction(
    Object.entries(DEFAULTS).map(([key, value]) =>
      prisma.setting.create({ data: { key, value } })
    )
  );

  const kategori = await Promise.all(
    [
      ["Nasi & Lauk", "nasi-lauk", 0],
      ["Prasmanan", "prasmanan", 1],
      ["Camilan", "camilan", 2],
      ["Minuman", "minuman", 3],
    ].map(([name, slug, order]) =>
      prisma.category.create({ data: { name: String(name), slug: String(slug), order: Number(order) } })
    )
  );

  const id = (slug: string) => kategori.find((k) => k.slug === slug)!.id;

  await prisma.dish.createMany({
    data: [
      {
        name: "Rawon Sandung Lamur",
        description: "Kuah kluwek yang direbus enam jam, disajikan dengan tauge pendek, telur asin, dan sambal terasi.",
        price: 38000,
        image: "/foto/rawon.jpg",
        isPopular: true,
        order: 0,
        categoryId: id("nasi-lauk"),
      },
      {
        name: "Ayam Bakar Bumbu Rujak",
        description: "Ayam kampung muda dibakar arang, dioles bumbu rujak pedas manis sampai mengaramel di kulitnya.",
        price: 32000,
        image: "/foto/ayam-bakar.jpg",
        isPopular: true,
        order: 1,
        categoryId: id("nasi-lauk"),
      },
      {
        name: "Nasi Kotak Eksekutif",
        description: "Nasi pandan, ayam bakar, udang goreng tepung, capcay, sambal, buah potong, dan air mineral.",
        price: 45000,
        image: "/foto/nasi-kotak.jpg",
        isPopular: true,
        order: 2,
        categoryId: id("nasi-lauk"),
      },
      {
        name: "Paket Prasmanan Melati",
        description: "Delapan menu utama, dua pilihan sup, buah dan puding, lengkap dengan peralatan saji serta pramusaji.",
        price: 65000,
        image: "/foto/prasmanan-melati.jpg",
        isPopular: true,
        order: 3,
        categoryId: id("prasmanan"),
      },
      {
        name: "Paket Prasmanan Cempaka",
        description: "Dua belas menu utama, dua gubuk masak di tempat, meja dessert, dan tiga pramusaji per seratus tamu.",
        price: 95000,
        image: "/foto/prasmanan-cempaka.jpg",
        order: 4,
        categoryId: id("prasmanan"),
      },
      {
        name: "Tumpeng Mini Tujuh Lauk",
        description: "Nasi kuning kerucut untuk sepuluh orang, dikelilingi tujuh lauk dan dihias janur segar.",
        price: 385000,
        image: "/foto/tumpeng.jpg",
        order: 5,
        categoryId: id("prasmanan"),
      },
      {
        name: "Pisang Goreng Madu",
        description: "Pisang raja matang pohon, digoreng tipis renyah, disiram madu hutan dan taburan keju.",
        price: 18000,
        image: "/foto/pisang-goreng.jpg",
        order: 6,
        categoryId: id("camilan"),
      },
      {
        name: "Es Dawet Ayu",
        description: "Dawet sagu aren, santan kelapa segar, dan gula kelapa cair yang direbus sendiri tiap pagi.",
        price: 15000,
        image: "/foto/es-dawet.jpg",
        isPopular: true,
        order: 7,
        categoryId: id("minuman"),
      },
    ],
  });

  await prisma.feature.createMany({
    data: [
      {
        icon: "leaf",
        title: "Bahan Segar",
        description: "Belanja pagi hari acara. Tidak ada bahan yang menginap lebih dari dua belas jam.",
        order: 0,
      },
      {
        icon: "chef",
        title: "Juru Masak Senior",
        description: "Delapan orang di dapur, rata-rata sepuluh tahun memegang wajan yang sama.",
        order: 1,
      },
      {
        icon: "timer",
        title: "Datang Lebih Awal",
        description: "Tim tiba 45 menit sebelum jam acara untuk menata dan memanaskan.",
        order: 2,
      },
      {
        icon: "heart",
        title: "Rasa Rumahan",
        description: "Resep keluarga sejak 2009. Tidak dimaniskan, tidak ditambah penyedap.",
        order: 3,
      },
    ],
  });

  console.log("Seed selesai. Buka http://localhost:3000 dan /admin.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
