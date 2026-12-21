"use client";

import Link from "next/link";
import { MessageCircle, ShoppingBag, Zap } from "lucide-react";
import { formatVND, zaloLink } from "@/lib/format";
import { getCategory } from "@/lib/categories";
import { isTallVideo } from "@/lib/video";
import { Overlay } from "./Overlay";
import { useCart } from "./CartProvider";
import { VideoFacade } from "./VideoFacade";
import { ProductSpecs } from "./ProductSpecs";
import { TrustBadges } from "./TrustBadges";
import { useBuy } from "./useBuy";
import type { Product } from "@/lib/types";

export function QuickView() {
  const { quick, closeQuick } = useCart();
  return (
    <Overlay open={!!quick} onClose={closeQuick} side="center" label={quick ? `Xem nhanh ${quick.name}` : "Xem nhanh"}>
      {quick && <QuickBody p={quick} />}
    </Overlay>
  );
}

function QuickBody({ p }: { p: Product }) {
  const { closeQuick } = useCart();
  const { soldOut, addToCart, buyNow } = useBuy(p);
  const tall = isTallVideo(p.videoUrl);

  return (
    <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex items-center justify-center bg-black md:min-h-[520px]">
        <div
          className={
            p.videoUrl
              ? tall
                ? "aspect-[9/16] h-[min(56svh,600px)] max-w-full"
                : "aspect-video w-full"
              : "aspect-square w-full"
          }
        >
          <VideoFacade p={p} />
        </div>
      </div>

      <div className="flex flex-col gap-4 p-5 sm:p-7">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-glow">{getCategory(p.category)?.name}</p>
          <h2 className="mt-1 pr-10 text-2xl font-bold leading-tight">{p.name}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-3xl font-bold text-gold">{formatVND(p.price)}</p>
            {soldOut && <span className="text-sm font-medium text-mist">Tạm hết hàng</span>}
          </div>
        </div>

        <ProductSpecs p={p} />
        {p.description && <p className="line-clamp-4 text-sm leading-relaxed text-mist">{p.description}</p>}
        <TrustBadges compact />

        <div className="sticky bottom-0 -mx-5 mt-auto flex flex-wrap gap-2 border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur sm:-mx-7 sm:px-7 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
          <button type="button" disabled={soldOut} onClick={() => buyNow()} data-autofocus className="sbtn-gold flex-1 !py-3">
            <Zap size={16} aria-hidden /> Mua ngay
          </button>
          <button type="button" disabled={soldOut} onClick={() => addToCart()} className="sbtn-ghost !py-3">
            <ShoppingBag size={16} aria-hidden /> Thêm giỏ
          </button>
          {zaloLink && (
            <a href={zaloLink} target="_blank" rel="noreferrer" className="sbtn-ghost !py-3" aria-label="Hỏi qua Zalo">
              <MessageCircle size={16} aria-hidden />
            </a>
          )}
        </div>
        <Link href={`/san-pham/${p.id}`} onClick={closeQuick} className="text-center text-sm font-medium text-glow hover:underline">
          Xem trang chi tiết đầy đủ →
        </Link>
      </div>
    </div>
  );
}
