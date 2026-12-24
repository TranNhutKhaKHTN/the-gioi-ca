/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { MapPin, Package } from "lucide-react";
import { ShopShell } from "@/components/ShopShell";
import { ShopAvatar } from "@/components/ShopAvatar";
import { listProducts } from "@/lib/db";
import { SHOPS } from "@/lib/shops";

export const dynamic = "force-dynamic";
export const metadata = { title: "Danh sách shop cá cảnh" };

export default async function ShopsPage() {
  const products = await listProducts();

  return (
    <ShopShell>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Danh sách shop</h1>
      <p className="mb-5 mt-1 text-sm text-mist">{SHOPS.length} shop đang bán trên web</p>

      <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {SHOPS.map((s) => (
          <li key={s.id}>
            <Link href={`/shop/${s.id}`} className="pcard flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white">
              <div className="h-32 bg-orange-100">
                {s.coverUrl && <img src={s.coverUrl} alt="" loading="lazy" className="h-full w-full object-cover" />}
              </div>
              <div className="flex flex-1 flex-col px-4 pb-4">
                <ShopAvatar shop={s} className="relative -mt-8 h-16 w-16" />
                <h2 className="mt-2 text-lg font-bold">{s.name}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{s.description}</p>
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><MapPin size={14} aria-hidden /> {s.area}</span>
                  <span className="flex items-center gap-1">
                    <Package size={14} aria-hidden /> {products.filter((p) => p.shopId === s.id).length} sản phẩm
                  </span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </ShopShell>
  );
}
