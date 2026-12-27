/** Semua jam di aplikasi ini memakai WIB, di mana pun servernya berada. */
export const hariIniWib = (tambahHari = 0) =>
  new Date(Date.now() + 7 * 3600_000 + tambahHari * 86_400_000).toISOString().slice(0, 10);
