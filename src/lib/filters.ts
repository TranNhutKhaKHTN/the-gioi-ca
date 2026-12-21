/** Bộ lọc sản phẩm: thuần hàm, dùng được cả ở server lẫn client. */
import type { Product } from "./types";
import { getCategory } from "./categories";

export type SortKey = "moi" | "gia-tang" | "gia-giam" | "sap-het";

export const SORT_LABEL: Record<SortKey, string> = {
  moi: "Mới nhất",
  "gia-tang": "Giá tăng dần",
  "gia-giam": "Giá giảm dần",
  "sap-het": "Sắp hết hàng",
};

export const SIZE_BUCKETS = [
  { slug: "nho", name: "Nhỏ (≤ 3 cm)" },
  { slug: "vua", name: "Vừa (3–6 cm)" },
  { slug: "lon", name: "Lớn (> 6 cm)" },
] as const;

export const QUICK_PRICES = [
  { label: "Dưới 100k", min: 0, max: 100000 },
  { label: "100–300k", min: 100000, max: 300000 },
  { label: "300–500k", min: 300000, max: 500000 },
  { label: "Trên 500k", min: 500000, max: 0 },
] as const;

export interface Filters {
  group?: string;
  cat?: string;
  q?: string;
  min?: number;
  max?: number; // 0 = không giới hạn
  colors: string[];
  sizes: string[];
  care: string[];
  temper: string[];
  origins: string[];
  tags: string[];
  video: boolean;
  instock: boolean;
  sort: SortKey;
}

type SP = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const csv = (v: string | string[] | undefined) =>
  (first(v) ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export function parseFilters(sp: SP, fixed?: { group?: string }): Filters {
  const [mn, mx] = (first(sp.gia) ?? "").split("-").map((n) => Math.max(0, Math.floor(Number(n)) || 0));
  const sort = first(sp.sap) as SortKey;
  return {
    group: fixed?.group ?? first(sp.nhom) ?? undefined,
    cat: first(sp.loai) || undefined,
    q: first(sp.q)?.trim() || undefined,
    min: mn || undefined,
    max: mx || undefined,
    colors: csv(sp.mau),
    sizes: csv(sp.kt),
    care: csv(sp.kho),
    temper: csv(sp.tinh),
    origins: csv(sp.xs),
    tags: csv(sp.tag),
    video: first(sp.video) === "1",
    instock: first(sp.con) === "1",
    sort: sort in SORT_LABEL ? sort : "moi",
  };
}

/** Chuyển bộ lọc thành query string (chỉ giữ giá trị khác mặc định). */
export function toQuery(f: Partial<Filters>, withGroup = true) {
  const p = new URLSearchParams();
  if (withGroup && f.group) p.set("nhom", f.group);
  if (f.cat) p.set("loai", f.cat);
  if (f.q) p.set("q", f.q);
  if (f.min || f.max) p.set("gia", `${f.min ?? 0}-${f.max ?? 0}`);
  if (f.colors?.length) p.set("mau", f.colors.join(","));
  if (f.sizes?.length) p.set("kt", f.sizes.join(","));
  if (f.care?.length) p.set("kho", f.care.join(","));
  if (f.temper?.length) p.set("tinh", f.temper.join(","));
  if (f.origins?.length) p.set("xs", f.origins.join(","));
  if (f.tags?.length) p.set("tag", f.tags.join(","));
  if (f.video) p.set("video", "1");
  if (f.instock) p.set("con", "1");
  if (f.sort && f.sort !== "moi") p.set("sap", f.sort);
  return p.toString();
}

/** Lấy số lớn nhất trong chuỗi kích thước, vd "4–5 cm" → 5 */
export function sizeCm(size?: string): number | null {
  if (!size) return null;
  const nums = size.replace(",", ".").match(/\d+(\.\d+)?/g)?.map(Number);
  return nums?.length ? Math.max(...nums) : null;
}

export function sizeBucket(size?: string) {
  const n = sizeCm(size);
  if (n === null) return null;
  return n <= 3 ? "nho" : n <= 6 ? "vua" : "lon";
}

export function applyFilters(items: Product[], f: Filters, norm: (s: string) => string) {
  const q = f.q ? norm(f.q) : "";
  const out = items.filter((p) => {
    if (q && !norm([p.name, p.description, ...(p.tags ?? []), p.origin ?? ""].join(" ")).includes(q)) return false;
    if (f.cat && p.category !== f.cat) return false;
    if (f.group && getCategory(p.category)?.group !== f.group) return false;
    if (f.min && p.price < f.min) return false;
    if (f.max && p.price > f.max) return false;
    if (f.colors.length && !f.colors.some((c) => p.colors?.includes(c))) return false;
    if (f.sizes.length && !f.sizes.includes(sizeBucket(p.size) ?? "")) return false;
    if (f.care.length && !f.care.includes(p.careLevel ?? "")) return false;
    if (f.temper.length && !f.temper.includes(p.temperament ?? "")) return false;
    if (f.origins.length && !f.origins.includes(p.origin ?? "")) return false;
    if (f.tags.length && !f.tags.every((t) => p.tags?.includes(t))) return false;
    if (f.video && !p.videoUrl) return false;
    if (f.instock && p.stock <= 0) return false;
    return true;
  });
  const byNew = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt);
  switch (f.sort) {
    case "gia-tang":
      return out.sort((a, b) => a.price - b.price);
    case "gia-giam":
      return out.sort((a, b) => b.price - a.price);
    case "sap-het":
      // còn hàng ít nhất lên trước; hết hàng xuống cuối
      return out.sort((a, b) => (a.stock <= 0 ? 1e9 : a.stock) - (b.stock <= 0 ? 1e9 : b.stock) || byNew(a, b));
    default:
      return out.sort(byNew);
  }
}
