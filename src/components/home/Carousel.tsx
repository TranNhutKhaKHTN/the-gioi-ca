"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "../ProductCard";

/** Hàng sản phẩm vuốt ngang được (scroll-snap); mũi tên cho desktop. */
export function Carousel({ items, label }: { items: Product[]; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="relative">
      <ul ref={ref} aria-label={label} className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth pb-1 sm:gap-3">
        {items.map((p) => (
          <li key={p.id} className="w-[44vw] max-w-[200px] shrink-0 snap-start sm:w-[190px]">
            <ProductCard p={p} />
          </li>
        ))}
      </ul>
      <button type="button" aria-label="Xem trước" onClick={() => scroll(-1)} className="glass absolute -left-3 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:text-glow lg:flex">
        <ChevronLeft size={20} aria-hidden />
      </button>
      <button type="button" aria-label="Xem tiếp" onClick={() => scroll(1)} className="glass absolute -right-3 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:text-glow lg:flex">
        <ChevronRight size={20} aria-hidden />
      </button>
    </div>
  );
}
