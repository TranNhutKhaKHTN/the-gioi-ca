import { NextResponse } from "next/server";
import { createOrder, getProduct, ReadOnlyError } from "@/lib/db";
import type { OrderItem } from "@/lib/types";

export async function POST(req: Request) {
  let body: {
    items?: { productId: string; qty: number }[];
    customer?: { name?: string; phone?: string; address?: string; note?: string };
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }

  const c = body.customer ?? {};
  const name = String(c.name ?? "").trim();
  const phone = String(c.phone ?? "").replace(/\s/g, "");
  const address = String(c.address ?? "").trim();
  if (!name || !/^\+?\d{9,12}$/.test(phone) || !address) {
    return NextResponse.json({ error: "Vui lòng nhập đủ họ tên, số điện thoại hợp lệ và địa chỉ" }, { status: 400 });
  }
  if (!Array.isArray(body.items) || !body.items.length) {
    return NextResponse.json({ error: "Giỏ hàng trống" }, { status: 400 });
  }

  // Giá luôn lấy từ server, không tin giá gửi lên từ trình duyệt
  const items: OrderItem[] = [];
  for (const it of body.items) {
    const qty = Math.floor(Number(it.qty));
    const p = await getProduct(String(it.productId));
    if (!p || p.status !== "published" || qty < 1) continue;
    if (p.stock < qty) {
      return NextResponse.json({ error: `“${p.name}” chỉ còn ${p.stock} sản phẩm` }, { status: 400 });
    }
    items.push({ productId: p.id, name: p.name, price: p.price, qty });
  }
  if (!items.length) {
    return NextResponse.json({ error: "Sản phẩm trong giỏ không còn bán" }, { status: 400 });
  }

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  try {
    const order = await createOrder({
      items,
      total,
      customer: { name, phone, address, note: String(c.note ?? "").trim() || undefined },
    });
    return NextResponse.json({ id: order.id, total: order.total });
  } catch (err) {
    if (!(err instanceof ReadOnlyError)) throw err;
    return NextResponse.json({ error: "Web chưa nhận đơn trực tuyến, vui lòng nhắn Zalo cho shop để đặt hàng" }, { status: 503 });
  }
}
