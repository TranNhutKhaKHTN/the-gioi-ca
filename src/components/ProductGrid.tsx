import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

/** dense: nhiều cột hơn (trang chủ, full-width) */
export function ProductGrid({ items, dense }: { items: Product[]; dense?: boolean }) {
  return (
    <div
      className={`grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 ${
        dense ? "md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6" : "lg:grid-cols-4 xl:grid-cols-5"
      }`}
    >
      {items.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  );
}
