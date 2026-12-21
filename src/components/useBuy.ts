"use client";

import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import { cartItemOf, useCart } from "./CartProvider";

/** "+ Giỏ" mở drawer; "Mua ngay" thêm vào giỏ rồi sang bước đặt hàng luôn. */
export function useBuy(p: Product) {
  const { add, closeQuick } = useCart();
  const router = useRouter();
  return {
    soldOut: p.stock <= 0,
    addToCart(qty = 1) {
      add(cartItemOf(p), qty);
    },
    buyNow(qty = 1) {
      add(cartItemOf(p), qty, { silent: true });
      closeQuick();
      router.push("/gio-hang");
    },
  };
}
