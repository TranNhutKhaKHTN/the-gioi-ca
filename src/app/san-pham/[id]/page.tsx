import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ShopShell } from "@/components/ShopShell";
import { VideoFacade } from "@/components/VideoFacade";
import { ProductBuy } from "@/components/ProductBuy";
import { ProductGrid } from "@/components/ProductGrid";
import { ColorDots, specRows } from "@/components/ProductSpecs";
import { TrustBadges } from "@/components/TrustBadges";
import { getProduct, listProducts } from "@/lib/db";
import { getCategory, getGroup } from "@/lib/categories";
import { getShop } from "@/lib/shops";
import { formatVND } from "@/lib/format";
import { isTallVideo } from "@/lib/video";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = await getProduct(id);
  return p ? { title: p.name, description: p.description.slice(0, 160) } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p || p.status !== "published") notFound();

  const cat = getCategory(p.category);
  const group = getGroup(cat?.group ?? "");
  const related = (await listProducts({ category: p.category })).filter((x) => x.id !== p.id).slice(0, 4);
  const shop = getShop(p.shopId);
  const tall = isTallVideo(p.videoUrl);

  return (
    <ShopShell>
      <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-sm text-slate-500" aria-label="Đường dẫn">
        <Link href="/" className="text-glow hover:underline">Trang chủ</Link>
        {group && (
          <>
            <span aria-hidden>›</span>
            <Link href={`/nhom/${group.slug}`} className="text-glow hover:underline">{group.name}</Link>
          </>
        )}
        {cat && (
          <>
            <span aria-hidden>›</span>
            <Link href={`/nhom/${cat.group}?loai=${cat.slug}`} className="text-glow hover:underline">{cat.name}</Link>
          </>
        )}
        <span aria-hidden>›</span>
        <span className="line-clamp-1 text-slate-700">{p.name}</span>
      </nav>

      <div className="scard grid gap-5 p-3 sm:p-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8">
        {/* Video luôn ở trên cùng */}
        <div>
          <div className="flex justify-center overflow-hidden rounded-md bg-black">
            <div
              className={
                p.videoUrl
                  ? tall
                    ? "aspect-[9/16] h-[min(50svh,640px)] max-w-full md:h-[min(68svh,660px)]"
                    : "aspect-video w-full"
                  : "aspect-square w-full"
              }
            >
              <VideoFacade p={p} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-xl font-bold leading-snug sm:text-2xl">{p.name}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
            {cat && <span className="rounded-sm border border-glow/40 px-2 text-xs leading-5 text-glow">{cat.name}</span>}
            {p.videoUrl && <span className="rounded-sm bg-glow px-2 text-xs leading-5 text-white">Video thật</span>}
            <span>{p.stock > 0 ? "Còn hàng" : "Tạm hết hàng"}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded bg-slate-50 px-4 py-3">
            <p className="text-3xl font-bold text-gold">{formatVND(p.price)}</p>
          </div>

          <dl className="space-y-3 text-sm">
            {shop && (
              <div className="flex gap-4">
                <dt className="w-24 shrink-0 text-slate-500">Shop bán</dt>
                <dd><Link href={`/shop/${shop.id}`} className="font-medium text-glow hover:underline">{shop.name}</Link></dd>
              </div>
            )}
            <div className="flex gap-4">
              <dt className="w-24 shrink-0 text-slate-500">Vận chuyển</dt>
              <dd>Giao nhanh nội thành · Thanh toán khi nhận hàng (COD)</dd>
            </div>
            <div className="flex gap-4">
              <dt className="w-24 shrink-0 text-slate-500">Bảo hành</dt>
              <dd>Cá chết khi nhận: quay video lúc mở hộp để được đổi cá mới</dd>
            </div>
            {specRows(p).map(([k, v]) => (
              <div key={k} className="flex gap-4">
                <dt className="w-24 shrink-0 text-slate-500">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            {!!p.colors?.length && (
              <div className="flex items-center gap-4">
                <dt className="w-24 shrink-0 text-slate-500">Màu sắc</dt>
                <dd><ColorDots colors={p.colors} /></dd>
              </div>
            )}
          </dl>

          <ProductBuy p={p} />

          <div className="border-t border-slate-100 pt-4">
            <TrustBadges compact />
          </div>
        </div>
      </div>

      <section className="scard mt-3 overflow-hidden sm:mt-4">
        <h2 className="bg-slate-50 px-4 py-3 text-base font-bold uppercase">Chi tiết sản phẩm</h2>
        <div className="space-y-3 p-4 text-sm leading-relaxed">
          {p.description ? <p className="whitespace-pre-line text-slate-700">{p.description}</p> : <p className="text-slate-500">Chưa có mô tả.</p>}
          {!!p.tags?.length && (
            <ul className="flex flex-wrap gap-2 pt-2" aria-label="Đặc điểm">
              {p.tags.map((t) => (
                <li key={t}>
                  <Link href={`/tim-kiem?tag=${encodeURIComponent(t)}`} className="chip">#{t}</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-3 sm:mt-4">
          <h2 className="scard mb-2 px-4 py-3 text-base font-extrabold uppercase text-glow sm:mb-3">Sản phẩm cùng loại</h2>
          <ProductGrid items={related} />
        </section>
      )}
    </ShopShell>
  );
}
