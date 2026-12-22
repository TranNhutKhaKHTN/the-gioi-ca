"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eye, Play, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatVND } from "@/lib/format";
import { getCategory } from "@/lib/categories";
import { parseVideoUrl, previewEmbedUrl } from "@/lib/video";
import { ProductThumb } from "./ProductThumb";
import { useCart } from "./CartProvider";
import { useBuy } from "./useBuy";

/** Card kiểu sàn TMĐT: ảnh vuông, tên 2 dòng, giá đỏ, vài nhãn nhỏ, nút mua gọn. */
export function ProductCard({ p }: { p: Product }) {
  const { openQuick } = useCart();
  const { soldOut, addToCart, buyNow } = useBuy(p);
  const [preview, setPreview] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const video = parseVideoUrl(p.videoUrl);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Chỉ chuột (desktop) mới phát xem trước; cảm ứng thì không tải gì cả.
  const enter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !video || soldOut) return;
    timer.current = setTimeout(() => setPreview(true), 450);
  };
  const leave = () => {
    clearTimeout(timer.current);
    setPreview(false);
  };

  return (
    <article
      className="pcard group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white"
      onPointerEnter={enter}
      onPointerLeave={leave}
    >
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Link href={`/san-pham/${p.id}`} aria-label={`Xem ${p.name}`} className="absolute inset-0 z-[1]" />
        <ProductThumb p={p} className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${soldOut ? "grayscale" : ""}`} />
        {preview && video && (
          <iframe
            src={previewEmbedUrl(video)}
            title={`Xem trước ${p.name}`}
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.35] bg-black"
            allow="autoplay; encrypted-media"
            tabIndex={-1}
          />
        )}

        {p.videoUrl && (
          <span className="pointer-events-none absolute left-0 top-2 z-[2] flex items-center gap-1 rounded-r-full bg-rose-500 pl-2 pr-3 py-0.5 text-[11px] font-semibold text-white shadow">
            <Play size={9} fill="currentColor" aria-hidden /> Video thật
          </span>
        )}
        <button
          type="button"
          onClick={() => openQuick(p)}
          aria-label={`Xem nhanh ${p.name}`}
          className="absolute right-2 top-2 z-[2] flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow transition hover:bg-glow hover:text-white md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
        >
          <Eye size={16} aria-hidden />
        </button>
        {soldOut && (
          <span className="absolute inset-0 z-[2] flex items-center justify-center bg-white/65">
            <span className="rounded-full bg-slate-700/85 px-4 py-1.5 text-sm font-semibold text-white">Hết hàng</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-2.5">
        <Link href={`/san-pham/${p.id}`} className="line-clamp-2 min-h-[2.5rem] text-[13px] leading-5 text-slate-800 hover:text-glow">
          {p.name}
        </Link>
        <div className="flex flex-wrap gap-1">
          <span className="rounded-sm border border-glow/40 px-1.5 text-[10px] leading-4 text-glow">{getCategory(p.category)?.name}</span>
          {p.origin && <span className="rounded-sm border border-slate-300 px-1.5 text-[10px] leading-4 text-slate-500">{p.origin}</span>}
        </div>
        <p className="mt-auto text-lg font-bold leading-6 text-gold">{formatVND(p.price)}</p>

        <div className="flex gap-1.5 pt-0.5">
          <button type="button" disabled={soldOut} onClick={() => buyNow()} className="sbtn-gold min-w-0 flex-1 !rounded-full !px-2 !py-2 text-xs font-bold">
            Mua ngay
          </button>
          <button
            type="button"
            disabled={soldOut}
            onClick={() => addToCart()}
            aria-label={`Thêm ${p.name} vào giỏ`}
            className="sbtn-ghost shrink-0 !rounded-full !px-3 !py-2"
          >
            <ShoppingCart size={15} aria-hidden />
            <span className="sr-only">+ Giỏ</span>
          </button>
        </div>
      </div>
    </article>
  );
}
