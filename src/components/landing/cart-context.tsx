"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type CartItem = {
  dishId: string;
  name: string;
  price: number;
  image: string;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  total: number;
  count: number;
  tambah: (item: Omit<CartItem, "qty">, qty?: number) => void;
  ubahJumlah: (dishId: string, qty: number) => void;
  hapus: (dishId: string) => void;
  kosongkan: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const tambah: CartContextValue["tambah"] = (item, qty = 1) => {
    setItems((prev) => {
      const ada = prev.find((p) => p.dishId === item.dishId);
      if (ada) {
        return prev.map((p) => (p.dishId === item.dishId ? { ...p, qty: p.qty + qty } : p));
      }
      return [...prev, { ...item, qty }];
    });
  };

  const ubahJumlah: CartContextValue["ubahJumlah"] = (dishId, qty) => {
    setItems((prev) => {
      if (qty <= 0) return prev.filter((p) => p.dishId !== dishId);
      return prev.map((p) => (p.dishId === dishId ? { ...p, qty } : p));
    });
  };

  const hapus: CartContextValue["hapus"] = (dishId) => {
    setItems((prev) => prev.filter((p) => p.dishId !== dishId));
  };

  const kosongkan = () => setItems([]);

  const total = useMemo(() => items.reduce((s, i) => s + i.price * i.qty, 0), [items]);
  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);

  const value = useMemo(
    () => ({ items, total, count, tambah, ubahJumlah, hapus, kosongkan }),
    [items, total, count]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart harus dipakai di dalam <CartProvider>");
  return ctx;
}
