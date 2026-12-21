"use client";

/* eslint-disable @next/next/no-img-element */
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { formatVND } from "@/lib/format";
import { Overlay } from "./Overlay";
import { useCart } from "./CartProvider";

export function MiniCart() {
  const { items, total, count, drawerOpen, closeDrawer, setQty, remove } = useCart();
  const router = useRouter();

  return (
    <Overlay open={drawerOpen} onClose={closeDrawer} side="right" label="Giỏ hàng" className="flex flex-col">
      <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
        <ShoppingBag size={20} className="text-glow" aria-hidden />
        <h2 className="text-xl font-bold">Giỏ hàng</h2>
        <span className="text-sm text-mist">({count})</span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-mist">
          <span className="text-5xl" aria-hidden>🫧</span>
          <p>Giỏ hàng đang trống.</p>
          <button type="button" onClick={closeDrawer} className="sbtn-ghost">
            Tiếp tục xem cá
          </button>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-slate-200 overflow-y-auto px-5">
            {items.map((i) => (
              <li key={i.productId} className="flex gap-3 py-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                  {i.thumb ? (
                    <img src={i.thumb} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-2xl">🐟</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-medium">{i.name}</p>
                  <p className="mt-0.5 text-sm font-semibold text-gold">{formatVND(i.price)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex items-center rounded-full border border-slate-200">
                      <button
                        type="button"
                        aria-label={`Giảm số lượng ${i.name}`}
                        className="flex h-8 w-8 items-center justify-center"
                        onClick={() => setQty(i.productId, i.qty - 1)}
                      >
                        <Minus size={14} aria-hidden />
                      </button>
                      <span className="w-6 text-center text-sm" aria-live="polite">{i.qty}</span>
                      <button
                        type="button"
                        aria-label={`Tăng số lượng ${i.name}`}
                        className="flex h-8 w-8 items-center justify-center disabled:opacity-40"
                        disabled={!!i.stock && i.qty >= i.stock}
                        onClick={() => setQty(i.productId, i.qty + 1)}
                      >
                        <Plus size={14} aria-hidden />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={`Xoá ${i.name} khỏi giỏ`}
                      className="ml-auto flex h-8 w-8 items-center justify-center rounded-full text-mist hover:text-red-400"
                      onClick={() => remove(i.productId)}
                    >
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="space-y-3 border-t border-slate-200 bg-slate-50 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-mist">Tạm tính</span>
              <span className="text-2xl font-bold text-gold">{formatVND(total)}</span>
            </div>
            <p className="text-xs text-mist">Thanh toán khi nhận hàng (COD). Phí ship shop báo khi xác nhận.</p>
            <button
              type="button"
              data-autofocus
              className="sbtn-gold w-full !py-3.5 text-base"
              onClick={() => {
                closeDrawer();
                router.push("/gio-hang");
              }}
            >
              Đặt hàng
            </button>
            <button type="button" onClick={closeDrawer} className="sbtn-ghost w-full">
              Tiếp tục xem cá
            </button>
          </div>
        </>
      )}
    </Overlay>
  );
}
