import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ShopShell } from "@/components/ShopShell";
import { CatalogLayout } from "@/components/CatalogLayout";
import { ProductGrid } from "@/components/ProductGrid";
import { EmptyState } from "@/components/EmptyState";
import { listProducts } from "@/lib/db";
import { getGroup } from "@/lib/categories";
import { parseFilters } from "@/lib/filters";
import { buildFacets } from "@/lib/facets";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ group: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGroup((await params).group);
  return g ? { title: g.name } : {};
}

export default async function GroupPage({ params, searchParams }: Props) {
  const { group } = await params;
  const g = getGroup(group);
  if (!g) notFound();

  const filters = parseFilters(await searchParams, { group });
  const items = await listProducts({ filters }); // lọc + sắp xếp trên server
  const inGroup = await listProducts({ filters: parseFilters({}, { group }) }); // để dựng các lựa chọn bộ lọc
  const suggestions = items.length ? [] : inGroup.filter((p) => p.stock > 0).slice(0, 4);

  return (
    <ShopShell>
      <Suspense>
        <CatalogLayout title={<>{g.emoji} {g.name}</>} total={items.length} facets={buildFacets(inGroup)} fixedGroup={group}>
          {items.length ? <ProductGrid items={items} /> : <EmptyState suggestions={suggestions} />}
        </CatalogLayout>
      </Suspense>
    </ShopShell>
  );
}
