"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatVND } from "@/lib/format";
import { cartItemOf, useCart } from "../CartProvider";
import { ProductThumb } from "../ProductThumb";

/** Combo cho người mới: gom sản phẩm có tag "dễ nuôi cho người mới"; tổng tiền = tổng giá thật (không giảm giá giả). */
export function StarterCombo({ items }: { items: Product[] }) {
  const { add } = useCart();
  const router = useRouter();
  const total = items.reduce((s, p) => s + p.price, 0);

  const addAll = (go: boolean) => {
    items.forEach((p, i) => add(cartItemOf(p), 1, { silent: go || i < items.length - 1 }));
    if (go) router.push("/gio-hang");
  };

  return (
    <div className="flex flex-col gap-4 p-3 sm:p-4 lg:flex-row lg:items-center">
      <ul className="grid flex-1 grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
        {items.map((p) => (
          <li key={p.id}>
            <Link href={`/san-pham/${p.id}`} className="group block">
              <div className="aspect-square overflow-hidden rounded-md border border-slate-200 lg:aspect-[4/3]">
                <ProductThumb p={p} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 group-hover:text-glow">{p.name}</p>
              <p className="text-sm font-bold text-gold">{formatVND(p.price)}</p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="shrink-0 rounded-lg bg-slate-50 p-4 text-center lg:w-64">
        <p className="text-xs text-slate-500">Trọn bộ {items.length} món</p>
        <p className="text-2xl font-extrabold text-gold">{formatVND(total)}</p>
        <div className="mt-3 flex flex-col gap-2">
          <button type="button" onClick={() => addAll(true)} className="sbtn-gold w-full">Mua cả bộ</button>
          <button type="button" onClick={() => addAll(false)} className="sbtn-ghost w-full">
            <ShoppingCart size={15} aria-hidden /> Thêm bộ vào giỏ
          </button>
        </div>
      </div>
    </div>
  );
}
