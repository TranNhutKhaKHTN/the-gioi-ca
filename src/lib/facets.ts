import "server-only";
import type { Product } from "./types";

/** Các lựa chọn bộ lọc có thật trong dữ liệu (chỉ gửi dữ liệu nhỏ xuống trình duyệt). */
export function buildFacets(items: Product[]) {
  const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "vi"));
  const maxPrice = items.reduce((m, p) => Math.max(m, p.price), 0);
  return {
    origins: uniq(items.map((p) => p.origin)),
    tags: uniq(items.flatMap((p) => p.tags ?? [])),
    priceBound: Math.max(500000, Math.ceil(maxPrice / 50000) * 50000),
  };
}
