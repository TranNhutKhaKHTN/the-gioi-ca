import Link from "next/link";
import { SearchX } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductGrid } from "./ProductGrid";

export function EmptyState({ query, suggestions }: { query?: string; suggestions: Product[] }) {
  return (
    <div>
      <div className="scard flex flex-col items-center gap-3 px-6 py-12 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-glow/10 text-glow">
          <SearchX size={30} aria-hidden />
        </span>
        <h2 className="text-2xl font-bold">Chưa tìm thấy {query ? `“${query}”` : "sản phẩm phù hợp"}</h2>
        <p className="max-w-md text-sm text-mist">
          Thử bỏ bớt bộ lọc, gõ từ khoá ngắn hơn, hoặc xem các gợi ý bên dưới. Bạn cũng có thể nhắn Zalo để shop tìm giúp.
        </p>
        <Link href="/tim-kiem" className="sbtn-glow mt-2">
          Xem tất cả sản phẩm
        </Link>
      </div>
      {suggestions.length > 0 && (
        <section className="mt-10">
          <h3 className="mb-4 text-xl font-bold">Có thể bạn sẽ thích</h3>
          <ProductGrid items={suggestions} />
        </section>
      )}
    </div>
  );
}
