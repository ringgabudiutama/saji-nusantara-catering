/** Data karangan untuk mode coba admin. Tidak pernah masuk ke database. */
const jamLalu = (j: number) => new Date(Date.now() - j * 3600_000);

const M = {
  rawon: ["Rawon Sandung Lamur", 38000],
  ayam: ["Ayam Bakar Bumbu Rujak", 32000],
  kotak: ["Nasi Kotak Eksekutif", 45000],
  tumpeng: ["Tumpeng Mini Tujuh Lauk", 385000],
  pisang: ["Pisang Goreng Madu", 18000],
  dawet: ["Es Dawet Ayu", 15000],
} as const;

type Baris = [keyof typeof M, number][];

const buat = (
  n: number, jam: number, name: string, baris: Baris, status: string, paymentMethod: string,
  alamat: string | null, note: string | null, handledBy: string | null
) => {
  const items = baris.map(([k, qty], i) => ({ id: `contoh-${n}-${i}`, name: M[k][0] as string, price: M[k][1] as number, qty }));
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  return {
    id: `contoh-${n}`, code: `CONTOH-${n}`, name, phone: `0812000000${n}0`, note,
    orderType: alamat ? "DELIVERY" : "DINE_IN", address: alamat, paymentMethod,
    total: subtotal + (alamat && subtotal < 300000 ? 10000 : 0),
    proofImage: status === "MENUNGGU_BAYAR" ? null : "SIMULASI",
    status, handledBy, createdAt: jamLalu(jam), items,
  };
};

export const pesananContoh = () => [
  buat(1, 0.4, "Dewi (contoh)", [["rawon", 2], ["dawet", 2]], "MENUNGGU_KONFIRMASI", "QRIS", null, "Sambalnya dipisah", null),
  buat(2, 1.2, "Bagas (contoh)", [["kotak", 12]], "MENUNGGU_KONFIRMASI", "TRANSFER", "Jl. Melati 12, Lowokwaru", null, null),
  buat(3, 2.5, "Sari (contoh)", [["ayam", 1], ["pisang", 2]], "MENUNGGU_BAYAR", "QRIS", null, null, null),
  buat(4, 4, "Hendra (contoh)", [["tumpeng", 1]], "LUNAS", "TRANSFER", "Jl. Kenanga 5, Blimbing", "Untuk syukuran jam 4 sore", "Sofi"),
  buat(5, 26, "Lina (contoh)", [["rawon", 4], ["ayam", 2]], "LUNAS", "QRIS", null, null, "Sofi"),
  buat(6, 30, "Yoga (contoh)", [["kotak", 5]], "DIBATALKAN", "QRIS", null, "Ganti tanggal", "Sofi"),
];

export const reservasiContoh = () => {
  const tgl = (h: number) => new Date(Date.now() + h * 86_400_000).toISOString().slice(0, 10);
  return [
    { id: "contoh-r1", name: "Rani (contoh)", phone: "081200000011", date: tgl(0), time: "19:00", guests: 4, note: "Meja dekat jendela", status: "BARU", createdAt: jamLalu(1) },
    { id: "contoh-r2", name: "Fajar (contoh)", phone: "081200000022", date: tgl(1), time: "12:30", guests: 10, note: "Makan siang kantor", status: "BARU", createdAt: jamLalu(3) },
    { id: "contoh-r3", name: "Maya (contoh)", phone: "081200000033", date: tgl(2), time: "18:00", guests: 2, note: null, status: "DIKONFIRMASI", createdAt: jamLalu(9) },
    { id: "contoh-r4", name: "Dimas (contoh)", phone: "081200000044", date: tgl(-1), time: "20:00", guests: 6, note: "Perlu kursi bayi", status: "SELESAI", createdAt: jamLalu(50) },
  ];
};
