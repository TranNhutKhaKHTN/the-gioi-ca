import { listOrders } from "@/lib/db";
import { formatDate, formatVND } from "@/lib/format";
import { setOrderStatus } from "../../actions";
import type { OrderStatus } from "@/lib/types";

const STATUS: Record<OrderStatus, { label: string; cls: string }> = {
  moi: { label: "Mới", cls: "bg-sky-100 text-sky-700" },
  "dang-giao": { label: "Đang giao", cls: "bg-amber-100 text-amber-700" },
  "hoan-thanh": { label: "Hoàn thành", cls: "bg-emerald-100 text-emerald-700" },
  huy: { label: "Huỷ", cls: "bg-slate-200 text-slate-600" },
};

export default async function OrdersPage() {
  const orders = await listOrders();
  return (
    <>
      <h1 className="mb-4 text-xl font-bold">Đơn hàng ({orders.length})</h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o.id} className="card p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold">{o.id}</span>
              <span className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS[o.status].cls}`}>
                {STATUS[o.status].label}
              </span>
              <span className="text-sm text-slate-500">{formatDate(o.createdAt)}</span>
              <span className="ml-auto font-bold text-brand-700">{formatVND(o.total)}</span>
            </div>
            <div className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-medium">{o.customer.name}</p>
                <a href={`tel:${o.customer.phone}`} className="text-brand-700">{o.customer.phone}</a>
                {" · "}
                <a href={`https://zalo.me/${o.customer.phone}`} target="_blank" className="text-brand-700">Zalo</a>
                <p className="text-slate-600">{o.customer.address}</p>
                {o.customer.note && <p className="mt-1 italic text-slate-500">“{o.customer.note}”</p>}
              </div>
              <ul className="text-slate-600">
                {o.items.map((i) => (
                  <li key={i.productId}>
                    {i.qty} × {i.name} — {formatVND(i.price * i.qty)}
                  </li>
                ))}
              </ul>
            </div>
            <form action={setOrderStatus} className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              <input type="hidden" name="id" value={o.id} />
              {(Object.keys(STATUS) as OrderStatus[])
                .filter((s) => s !== o.status)
                .map((s) => (
                  <button key={s} name="status" value={s} className="btn-outline px-3 py-1 text-xs">
                    → {STATUS[s].label}
                  </button>
                ))}
            </form>
          </div>
        ))}
        {!orders.length && <p className="card p-8 text-center text-slate-500">Chưa có đơn hàng nào.</p>}
      </div>
    </>
  );
}
