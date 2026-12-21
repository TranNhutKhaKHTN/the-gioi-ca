import Link from "next/link";
import { ShopShell } from "@/components/ShopShell";
import { ProductGrid } from "@/components/ProductGrid";
import { TrustBadges } from "@/components/TrustBadges";
import { Banner } from "@/components/home/Banner";
import { Carousel } from "@/components/home/Carousel";
import { StarterCombo } from "@/components/home/StarterCombo";
import { TikTokCta } from "@/components/home/TikTokCta";
import { listProducts } from "@/lib/db";
import { BEGINNER_TAG, GROUPS, getCategory } from "@/lib/categories";
import { LOW_STOCK } from "@/components/StockBadge";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Danh mục gọn trên trang chủ (1 hàng) */
const QUICK_CATS = [
  { name: "Cá", emoji: "🐠", href: "/nhom/ca-canh" },
  { name: "Thủy sinh", emoji: "🌿", href: "/nhom/cay-thuy-sinh" },
  { name: "Tiểu cảnh", emoji: "🪨", href: "/nhom/trang-tri?loai=tieu-canh" },
  { name: "Thiết bị", emoji: "🔧", href: "/nhom/phu-kien" },
  { name: "Tôm ốc", emoji: "🦐", href: "/nhom/ca-canh?loai=tep-oc" },
  { name: "Thức ăn", emoji: "🥣", href: "/nhom/thuc-an-thuoc?loai=thuc-an" },
  { name: "Thuốc vi sinh", emoji: "💊", href: "/nhom/thuc-an-thuoc?loai=thuoc" },
  { name: "Bể cá", emoji: "🐟", href: "/nhom/phu-kien?loai=be-ca" },
];

function Section({ title, href, tone = "text-glow", children }: { title: string; href?: string; tone?: string; children: React.ReactNode }) {
  return (
    <section className="scard overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-3 sm:px-4">
        <h2 className={`text-base font-extrabold uppercase tracking-wide sm:text-lg ${tone}`}>{title}</h2>
        {href && (
          <Link href={href} className="text-sm text-glow hover:underline">
            Xem tất cả ›
          </Link>
        )}
      </div>
      <div className="p-2 sm:p-4">{children}</div>
    </section>
  );
}

export default async function HomePage() {
  const products = await listProducts();
  const groupOf = (p: Product) => getCategory(p.category)?.group;
  const fish = products.filter((p) => groupOf(p) === "ca-canh");
  const counts = Object.fromEntries(GROUPS.map((g) => [g.slug, products.filter((p) => groupOf(p) === g.slug).length]));

  // Combo người mới: các món có tag, còn hàng – ưu tiên mỗi loại 1 món rồi bù thêm, tối đa 8 món
  const beginner = products.filter((p) => p.stock > 0 && p.tags?.includes(BEGINNER_TAG));
  const seen = new Set<string>();
  const starter: Product[] = [];
  for (const p of beginner) if (!seen.has(p.category)) (seen.add(p.category), starter.push(p));
  for (const p of beginner) if (starter.length < 8 && !starter.includes(p)) starter.push(p);
  starter.splice(8);
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK).sort((a, b) => a.stock - b.stock).slice(0, 16);

  return (
    <ShopShell>
      <div className="space-y-3 sm:space-y-4">
        <div className="grid gap-2 sm:gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Banner />
          <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-1">
            {[
              { g: GROUPS[1], img: "/fish/mau-reu001.jpg" },
              { g: GROUPS[2], img: "/fish/mau-loc001.jpg" },
            ].map(({ g, img }, i) => (
              <Link
                key={g.slug}
                href={`/nhom/${g.slug}`}
                className={`glow-card relative flex min-h-[100px] items-center overflow-hidden rounded-lg p-4 text-white lg:min-h-0 ${i === 0 ? "bg-gradient-to-r from-[#0f766e] to-[#22c55e]" : "bg-gradient-to-r from-[#3730a3] to-[#6366f1]"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/0" aria-hidden />
                <div className="relative">
                  <p className="text-lg font-extrabold sm:text-xl">{g.name}</p>
                  <p className="text-xs text-white/85">{counts[g.slug]} sản phẩm ›</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <TrustBadges />

        <Section title="Danh mục">
          <ul className="no-scrollbar -mx-1 flex justify-between gap-1 overflow-x-auto sm:gap-2">
            {QUICK_CATS.map((c) => (
              <li key={c.name} className="min-w-[76px] flex-1">
                <Link href={c.href} className="group flex flex-col items-center gap-2 px-1 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-2xl transition group-hover:border-glow group-hover:bg-glow/5 sm:h-16 sm:w-16 sm:text-3xl">
                    {c.emoji}
                  </span>
                  <span className="whitespace-nowrap text-xs font-medium text-slate-700 group-hover:text-glow sm:text-sm">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        {lowStock.length > 0 && (
          <Section title="🔥 Sắp hết hàng" href="/tim-kiem?sap=sap-het" tone="text-gold">
            <Carousel items={lowStock} label="Sắp hết hàng" />
          </Section>
        )}

        {starter.length >= 2 && (
          <div id="combo" className="scroll-mt-32">
            <Section title="Combo cho người mới">
              <StarterCombo items={starter} />
            </Section>
          </div>
        )}

        {fish.length > 0 && (
          <Section title="Cá mới về" href="/nhom/ca-canh">
            <Carousel items={fish.slice(0, 12)} label="Cá mới về" />
          </Section>
        )}

        <section>
          <div className="scard mb-2 border-b-[3px] border-b-glow px-4 py-3 text-center sm:mb-3">
            <h2 className="text-base font-extrabold uppercase tracking-wide text-glow sm:text-lg">Gợi ý hôm nay</h2>
          </div>
          <ProductGrid items={products.slice(0, 18)} dense />
          {products.length > 18 && (
            <div className="mt-4 text-center">
              <Link href="/tim-kiem" className="sbtn-ghost !bg-white !px-12 !py-2.5">Xem thêm</Link>
            </div>
          )}
        </section>

        <TikTokCta />
      </div>
    </ShopShell>
  );
}
