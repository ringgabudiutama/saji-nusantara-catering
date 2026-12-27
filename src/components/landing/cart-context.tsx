"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartItem = { dishId: string; name: string; price: number; image: string; qty: number };

type CartContextValue = {
  items: CartItem[];
  total: number;
  count: number;
  buka: boolean;
  setBuka: (v: boolean) => void;
  tambah: (item: Omit<CartItem, "qty">, qty?: number) => void;
  ubahJumlah: (dishId: string, qty: number) => void;
  hapus: (dishId: string) => void;
  kosongkan: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const KUNCI = "saji_keranjang";
const batas = (n: number) => Math.min(500, Math.max(0, Math.round(n) || 0));

/** Isi keranjang disimpan di browser, jadi tidak hilang saat halaman dimuat ulang. */
export function CartProvider({ children, menu }: { children: ReactNode; menu: { id: string; name: string; price: number; image: string }[] }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [siap, setSiap] = useState(false);
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    try {
      const lama = JSON.parse(localStorage.getItem(KUNCI) ?? "[]") as { dishId: string; qty: number }[];
      setItems(
        lama.flatMap((l) => {
          const m = menu.find((x) => x.id === l.dishId);
          const qty = batas(l.qty);
          return m && qty ? [{ dishId: m.id, name: m.name, price: m.price, image: m.image, qty }] : [];
        })
      );
    } catch {
      /* isi lama rusak, mulai dari kosong */
    }
    setSiap(true);
  }, [menu]);

  useEffect(() => {
    if (!siap) return;
    try {
      localStorage.setItem(KUNCI, JSON.stringify(items.map(({ dishId, qty }) => ({ dishId, qty }))));
    } catch {
      /* penyimpanan browser dimatikan */
    }
  }, [items, siap]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      total: items.reduce((s, i) => s + i.price * i.qty, 0),
      count: items.reduce((s, i) => s + i.qty, 0),
      buka,
      setBuka,
      tambah: (item, qty = 1) =>
        setItems((prev) =>
          prev.some((p) => p.dishId === item.dishId)
            ? prev.map((p) => (p.dishId === item.dishId ? { ...p, qty: batas(p.qty + qty) } : p))
            : [...prev, { ...item, qty: batas(qty) }]
        ),
      ubahJumlah: (id, qty) =>
        setItems((prev) => (batas(qty) ? prev.map((p) => (p.dishId === id ? { ...p, qty: batas(qty) } : p)) : prev.filter((p) => p.dishId !== id))),
      hapus: (id) => setItems((prev) => prev.filter((p) => p.dishId !== id)),
      kosongkan: () => setItems([]),
    }),
    [items, buka]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCartOpsional = () => useContext(CartContext);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart harus dipakai di dalam <CartProvider>");
  return ctx;
}
