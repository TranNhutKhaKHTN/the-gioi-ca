"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MotionConfig } from "motion/react";
import type { Product } from "@/lib/types";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  thumb?: string;
  stock?: number; // chỉ để chặn số lượng ở trình duyệt; server vẫn kiểm tra lại
  qty: number;
}

interface CartCtx {
  items: CartItem[];
  count: number;
  total: number;
  /** đã đọc xong giỏ từ localStorage */
  ready: boolean;
  /** tăng mỗi lần thêm hàng – dùng để chạy hiệu ứng rung/nảy ở icon giỏ */
  bump: number;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  /** silent = true: không mở drawer (dùng cho "Mua ngay") */
  add: (item: Omit<CartItem, "qty">, qty?: number, opts?: { silent?: boolean }) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  quick: Product | null;
  openQuick: (p: Product) => void;
  closeQuick: () => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
}

const Ctx = createContext<CartCtx | null>(null);
const KEY = "cart_v1";

export function cartItemOf(p: Product): Omit<CartItem, "qty"> {
  return { productId: p.id, name: p.name, price: p.price, thumb: p.imageUrl || p.thumbnailUrl, stock: p.stock };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [bump, setBump] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quick, setQuick] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items, loaded]);

  const add = useCallback<CartCtx["add"]>((item, qty = 1, opts) => {
    setItems((prev) => {
      const cap = item.stock && item.stock > 0 ? item.stock : Infinity;
      const found = prev.find((p) => p.productId === item.productId);
      if (found)
        return prev.map((p) =>
          p.productId === item.productId ? { ...p, ...item, qty: Math.min(cap, p.qty + qty) } : p,
        );
      return [...prev, { ...item, qty: Math.min(cap, qty) }];
    });
    setBump((b) => b + 1);
    if (!opts?.silent) setDrawerOpen(true);
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((p) => p.productId !== productId)
        : prev.map((p) =>
            p.productId === productId ? { ...p, qty: p.stock ? Math.min(p.stock, qty) : qty } : p,
          ),
    );
  }, []);

  const value = useMemo<CartCtx>(
    () => ({
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      total: items.reduce((s, i) => s + i.qty * i.price, 0),
      ready: loaded,
      bump,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      add,
      setQty,
      remove: (id) => setItems((prev) => prev.filter((p) => p.productId !== id)),
      clear: () => setItems([]),
      quick,
      openQuick: setQuick,
      closeQuick: () => setQuick(null),
      searchOpen,
      setSearchOpen,
    }),
    [items, loaded, bump, drawerOpen, add, setQty, quick, searchOpen],
  );

  return (
    <Ctx.Provider value={value}>
      {/* tôn trọng prefers-reduced-motion cho mọi hiệu ứng của motion */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart phải nằm trong CartProvider");
  return c;
}
