import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";
import { SHOP_NAME } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3">
          <span className="font-bold text-brand-700">🐠 {SHOP_NAME} · Người bán</span>
          <nav className="flex gap-1 text-sm">
            <Link href="/admin" className="rounded-md px-3 py-1.5 hover:bg-slate-100">Sản phẩm</Link>
            <Link href="/admin/don-hang" className="rounded-md px-3 py-1.5 hover:bg-slate-100">Đơn hàng</Link>
            <Link href="/" target="_blank" className="rounded-md px-3 py-1.5 hover:bg-slate-100">Xem shop ↗</Link>
          </nav>
          <form action={logout} className="ml-auto">
            <button className="text-sm text-slate-500 hover:text-slate-800">Đăng xuất</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
