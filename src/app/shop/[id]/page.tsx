/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MapPin, MessageCircle, Package } from "lucide-react";
import { ShopShell } from "@/components/ShopShell";
import { ShopAvatar } from "@/components/ShopAvatar";
import { ProductGrid } from "@/components/ProductGrid";
import { listProducts } from "@/lib/db";
import { getShop } from "@/lib/shops";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getShop((await params).id);
  return s ? { title: s.name, description: s.description } : {};
}

export default async function ShopPage({ params }: Props) {
  const shop = getShop((await params).id);
  if (!shop) notFound();
  const items = (await listProducts()).filter((p) => p.shopId === shop.id);

  return (
    <ShopShell>
      <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-sm text-slate-500" aria-label="Đường dẫn">
        <Link href="/" className="text-glow hover:underline">Trang chủ</Link>
        <span aria-hidden>›</span>
        <Link href="/shop" className="text-glow hover:underline">Danh sách shop</Link>
        <span aria-hidden>›</span>
        <span className="line-clamp-1 text-slate-700">{shop.name}</span>
      </nav>

      <section className="scard overflow-hidden">
        <div className="h-36 bg-orange-100 sm:h-56">
          {shop.coverUrl && <img src={shop.coverUrl} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="px-4 pb-5 sm:px-6">
          <ShopAvatar shop={shop} className="relative -mt-10 h-20 w-20 sm:-mt-12 sm:h-24 sm:w-24" />
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{shop.name}</h1>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{shop.description}</p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
                <span className="flex items-center gap-1.5"><MapPin size={16} aria-hidden /> {shop.area}</span>
                <span className="flex items-center gap-1.5"><Package size={16} aria-hidden /> {items.length} sản phẩm</span>
              </div>
            </div>
            {shop.zalo && (
              <a href={`https://zalo.me/${shop.zalo}`} target="_blank" rel="noreferrer" className="sbtn-glow shrink-0">
                <MessageCircle size={16} aria-hidden /> Nhắn Zalo shop
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="mt-6 sm:mt-8">
        <h2 className="sec-title mb-3 text-lg font-extrabold tracking-tight sm:mb-4 sm:text-2xl">Sản phẩm của shop</h2>
        {items.length ? (
          <ProductGrid items={items} />
        ) : (
          <p className="scard py-12 text-center text-sm text-mist">Shop chưa đăng sản phẩm nào.</p>
        )}
      </section>
    </ShopShell>
  );
}
