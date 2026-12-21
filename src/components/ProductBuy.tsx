"use client";

import { useState } from "react";
import { MessageCircle, Minus, Plus, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/types";
import { zaloLink } from "@/lib/format";
import { unitOf } from "./StockBadge";
import { useBuy } from "./useBuy";

/** Khối mua hàng của trang sản phẩm + thanh mua dính đáy 3 phần (mobile) giống app sàn TMĐT. */
export function ProductBuy({ p }: { p: Product }) {
  const { soldOut, addToCart, buyNow } = useBuy(p);
  const [qty, setQty] = useState(1);

  return (
    <>
      <div className="space-y-4">
        {!soldOut && (
          <div className="flex items-center gap-4">
            <span className="w-24 shrink-0 text-sm text-slate-500">Số lượng</span>
            <div className="flex items-center rounded border border-slate-300">
              <button type="button" aria-label="Giảm số lượng" className="flex h-9 w-9 items-center justify-center hover:bg-slate-50 disabled:opacity-40" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>
                <Minus size={15} aria-hidden />
              </button>
              <span className="w-12 border-x border-slate-300 text-center text-sm font-medium" aria-live="polite">{qty}</span>
              <button type="button" aria-label="Tăng số lượng" className="flex h-9 w-9 items-center justify-center hover:bg-slate-50 disabled:opacity-40" disabled={qty >= p.stock} onClick={() => setQty((q) => Math.min(p.stock, q + 1))}>
                <Plus size={15} aria-hidden />
              </button>
            </div>
            <span className="text-sm text-slate-500">{p.stock} {unitOf(p.category)} có sẵn</span>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={soldOut} onClick={() => addToCart(qty)} className="sbtn-ghost !bg-glow/10 !px-6 !py-3">
            <ShoppingCart size={18} aria-hidden /> Thêm vào giỏ hàng
          </button>
          <button type="button" disabled={soldOut} onClick={() => buyNow(qty)} className="sbtn-gold !px-12 !py-3 text-base">
            {soldOut ? "Hết hàng" : "Mua ngay"}
          </button>
          {zaloLink && (
            <a href={zaloLink} target="_blank" rel="noreferrer" className="sbtn-ghost !border-slate-300 !bg-white !text-slate-700 !px-5 !py-3">
              <MessageCircle size={18} aria-hidden /> Chat Zalo
            </a>
          )}
        </div>
      </div>

      {/* thanh mua dính đáy – chỉ mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex h-14 border-t border-slate-200 bg-white md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        {zaloLink && (
          <a href={zaloLink} target="_blank" rel="noreferrer" aria-label="Chat Zalo với shop" className="flex w-16 flex-col items-center justify-center gap-0.5 border-r border-slate-200 text-[11px] text-glow">
            <MessageCircle size={20} aria-hidden /> Chat
          </a>
        )}
        <button type="button" disabled={soldOut} onClick={() => addToCart(qty)} className="flex flex-1 flex-col items-center justify-center gap-0.5 bg-glow/10 text-[11px] font-medium text-glow disabled:opacity-50">
          <ShoppingCart size={20} aria-hidden /> Thêm vào giỏ
        </button>
        <button type="button" disabled={soldOut} onClick={() => buyNow(qty)} className="flex flex-[1.3] items-center justify-center bg-gradient-to-r from-[#0a56b8] via-[#0b6fd6] to-[#0ea5c6] text-sm font-bold text-white disabled:opacity-50">
          {soldOut ? "Hết hàng" : "Mua ngay"}
        </button>
      </div>
    </>
  );
}
