import { prisma } from "./prisma";
import { DEFAULTS, type Settings } from "./settings";

/** Nilai dari database ditimpa di atas nilai bawaan, jadi tidak pernah kosong. */
export async function getSettings(): Promise<Settings> {
  const rows = await prisma.setting.findMany().catch(() => []);
  const dari = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { ...DEFAULTS, ...dari };
}
