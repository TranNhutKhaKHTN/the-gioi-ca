import { NextResponse } from "next/server";
import { listProducts } from "@/lib/db";

/** Gợi ý tìm kiếm tức thì (chỉ đọc, chỉ sản phẩm đang bán). */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 1) return NextResponse.json({ items: [] });
  const items = (await listProducts({ q })).slice(0, 6).map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    thumb: p.imageUrl || p.thumbnailUrl || null,
    stock: p.stock,
    category: p.category,
  }));
  return NextResponse.json({ items });
}
