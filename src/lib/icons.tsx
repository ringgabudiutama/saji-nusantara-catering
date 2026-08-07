import { Award, ChefHat, HandPlatter, Heart, Leaf, Soup, Sparkles, Timer } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/** Pilihan ikon untuk kartu keunggulan — muncul sebagai dropdown di admin. */
export const IKON: Record<string, LucideIcon> = {
  leaf: Leaf,
  chef: ChefHat,
  platter: HandPlatter,
  heart: Heart,
  timer: Timer,
  award: Award,
  soup: Soup,
  sparkles: Sparkles,
};

export const NAMA_IKON: Record<string, string> = {
  leaf: "Daun (bahan segar)",
  chef: "Topi koki",
  platter: "Nampan saji",
  heart: "Hati",
  timer: "Jam (tepat waktu)",
  award: "Penghargaan",
  soup: "Semangkuk sup",
  sparkles: "Kilau",
};

export const ikonAtau = (key: string): LucideIcon => IKON[key] ?? Leaf;
