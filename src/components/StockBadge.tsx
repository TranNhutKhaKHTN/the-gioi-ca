import { getCategory } from "@/lib/categories";

export const LOW_STOCK = 3;

/** Đơn vị đếm: cá/tép/ốc → "con", còn lại → "sản phẩm" */
export function unitOf(category: string) {
  const g = getCategory(category)?.group;
  return g === "ca-canh" ? "con" : "sản phẩm";
}

/** Chỉ hiện khi tồn kho THẬT ≤ 3 – không bịa số liệu khan hiếm. */
export function StockBadge({ stock, category, className = "" }: { stock: number; category: string; className?: string }) {
  if (stock <= 0 || stock > LOW_STOCK) return null;
  return (
    <span className={`inline-flex items-center rounded-sm bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600 ring-1 ring-red-200 ${className}`}>
      Chỉ còn {stock} {unitOf(category)}
    </span>
  );
}
