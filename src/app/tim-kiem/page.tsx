import { Suspense } from "react";
import type { Metadata } from "next";
import { ShopShell } from "@/components/ShopShell";
import { CatalogLayout } from "@/components/CatalogLayout";
import { ProductGrid } from "@/components/ProductGrid";
import { EmptyState } from "@/components/EmptyState";
import { listProducts } from "@/lib/db";
import { parseFilters } from "@/lib/filters";
import { buildFacets } from "@/lib/facets";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tìm kiếm" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = parseFilters(await searchParams);
  const items = await listProducts({ filters });
  const all = await listProducts({});
  const suggestions = items.length ? [] : all.filter((p) => p.stock > 0).slice(0, 4);

  return (
    <ShopShell>
      <Suspense>
        <CatalogLayout
          title={filters.q ? <>Kết quả cho “{filters.q}”</> : "Tất cả sản phẩm"}
          total={items.length}
          facets={buildFacets(all)}
        >
          {items.length ? <ProductGrid items={items} /> : <EmptyState query={filters.q} suggestions={suggestions} />}
        </CatalogLayout>
      </Suspense>
    </ShopShell>
  );
}
