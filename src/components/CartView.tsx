"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "./CartProvider";
import { TrustBadges } from "./TrustBadges";
import { formatVND, zaloLink } from "@/lib/format";

interface Done {
  id: string;
  total: number;
}

const CUSTOMER_KEY = "customer_v1";
type Customer = { name: string; phone: string; address: string; note: string };
const EMPTY: Customer = { name: "", phone: "", address: "", note: "" };

export function CartView() {
  const { items, total, ready, setQty, remove, clear } = useCart();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [c, setC] = useState<Customer>(EMPTY);

  // nhớ thông tin khách cho lần sau
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CUSTOMER_KEY);
      if (raw) setC({ ...EMPTY, ...JSON.parse(raw) });
    } catch {}
  }, []);
  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setC((prev) => ({ ...prev, [k]: e.target.value }));

  if (done) {
    return (
      <div className="scard mx-auto max-w-lg p-8 text-center sm:p-10">
        <CheckCircle2 size={56} className="mx-auto text-glow" aria-hidden />
        <h2 className="mt-4 text-3xl font-bold">Đặt hàng thành công!</h2>
        <p className="mt-3 text-mist">
          Mã đơn <b className="text-ink">{done.id}</b> – tổng <b className="text-gold">{formatVND(done.total)}</b>. Shop sẽ gọi xác nhận trong thời gian sớm nhất.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/" className="sbtn-glow">Tiếp tục mua sắm</Link>
          {zaloLink && (
            <a href={zaloLink} target="_blank" rel="noreferrer" className="sbtn-ghost">
              <MessageCircle size={16} aria-hidden /> Nhắn Zalo cho shop
            </a>
          )}
        </div>
      </div>
    );
  }

  if (!ready) return <div className="py-24 text-center text-mist">Đang tải giỏ hàng…</div>;

  if (!items.length) {
    return (
      <div className="scard flex flex-col items-center gap-3 py-16 text-center">
        <span className="text-5xl" aria-hidden>🫧</span>
        <p className="text-mist">Giỏ hàng đang trống.</p>
        <Link href="/tim-kiem" className="sbtn-glow">Xem sản phẩm</Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
          customer: { name: c.name, phone: c.phone, address: c.address, note: c.note },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Có lỗi, vui lòng thử lại");
      try {
        localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ name: c.name, phone: c.phone, address: c.address }));
      } catch {}
      clear();
      setDone({ id: data.id, total: data.total });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-8">
      <ul className="scard divide-y divide-slate-200 px-4 sm:px-5">
        {items.map((i) => (
          <li key={i.productId} className="flex items-center gap-3 py-4 sm:gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-2 sm:h-20 sm:w-20">
              {i.thumb ? (
                <img src={i.thumb} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl">🐟</div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/san-pham/${i.productId}`} className="line-clamp-2 text-sm font-medium hover:text-glow">
                {i.name}
              </Link>
              <p className="mt-0.5 text-sm text-mist">{formatVND(i.price)}</p>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center rounded-full border border-slate-200">
                  <button type="button" aria-label={`Giảm số lượng ${i.name}`} className="flex h-8 w-8 items-center justify-center" onClick={() => setQty(i.productId, i.qty - 1)}>
                    <Minus size={14} aria-hidden />
                  </button>
                  <span className="w-7 text-center text-sm">{i.qty}</span>
                  <button type="button" aria-label={`Tăng số lượng ${i.name}`} className="flex h-8 w-8 items-center justify-center disabled:opacity-40" disabled={!!i.stock && i.qty >= i.stock} onClick={() => setQty(i.productId, i.qty + 1)}>
                    <Plus size={14} aria-hidden />
                  </button>
                </div>
                <button type="button" aria-label={`Xoá ${i.name}`} onClick={() => remove(i.productId)} className="flex h-8 w-8 items-center justify-center rounded-full text-mist hover:text-red-400">
                  <Trash2 size={16} aria-hidden />
                </button>
              </div>
            </div>
            <p className="text-lg font-bold text-gold">{formatVND(i.price * i.qty)}</p>
          </li>
        ))}
      </ul>

      <form onSubmit={submit} className="scard space-y-4 p-5 sm:p-6 lg:sticky lg:top-28">
        <h2 className="text-xl font-bold">Thông tin giao hàng</h2>
        <div>
          <label htmlFor="c-name" className="slabel">Họ tên *</label>
          <input id="c-name" name="name" required autoComplete="name" value={c.name} onChange={set("name")} className="sinput" />
        </div>
        <div>
          <label htmlFor="c-phone" className="slabel">Số điện thoại *</label>
          <input id="c-phone" name="phone" required inputMode="tel" autoComplete="tel" pattern="[0-9+ ]{9,13}" title="Số điện thoại 9–12 chữ số" value={c.phone} onChange={set("phone")} className="sinput" />
        </div>
        <div>
          <label htmlFor="c-address" className="slabel">Địa chỉ *</label>
          <textarea id="c-address" name="address" required rows={2} autoComplete="street-address" value={c.address} onChange={set("address")} className="sinput" />
        </div>
        <div>
          <label htmlFor="c-note" className="slabel">Ghi chú</label>
          <textarea id="c-note" name="note" rows={2} value={c.note} onChange={set("note")} className="sinput" placeholder="Giờ nhận hàng, yêu cầu thêm…" />
        </div>

        <div className="flex items-baseline justify-between border-t border-slate-200 pt-4">
          <span className="text-mist">Tổng</span>
          <span className="text-3xl font-bold text-gold">{formatVND(total)}</span>
        </div>
        <p className="text-xs text-mist">Thanh toán khi nhận hàng (COD). Phí ship shop báo khi xác nhận. Thông tin được nhớ trên máy này cho lần sau.</p>
        {error && <p role="alert" className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <button disabled={sending} className="sbtn-gold w-full !py-3.5 text-base">
          {sending ? "Đang gửi…" : "Đặt hàng"}
        </button>
        {zaloLink && (
          <a href={zaloLink} target="_blank" rel="noreferrer" className="sbtn-ghost w-full">
            <MessageCircle size={16} aria-hidden /> Cần tư vấn? Nhắn Zalo
          </a>
        )}
        <TrustBadges compact />
      </form>
    </div>
  );
}
