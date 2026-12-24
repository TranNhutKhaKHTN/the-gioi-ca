"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, clearSession, requireAdmin, setSession } from "@/lib/auth";
import { createProduct, deleteProduct, ReadOnlyError, updateOrderStatus, updateProduct } from "@/lib/db";
import { getCategory, getColor } from "@/lib/categories";
import { getShop } from "@/lib/shops";
import { parseVideoUrl } from "@/lib/video";
import type { CareLevel, OrderStatus, Product, Temperament } from "@/lib/types";

/* ---------- Đăng nhập ---------- */

export async function login(_: unknown, formData: FormData) {
  if (!checkPassword(String(formData.get("password") ?? ""))) {
    return { error: "Sai mật khẩu" };
  }
  await setSession();
  redirect("/admin");
}

export async function logout() {
  await clearSession();
  redirect("/admin/dang-nhap");
}

/* ---------- Sản phẩm ---------- */

export type SaveState = { error?: string } | undefined;

export async function saveProduct(_: SaveState, formData: FormData): Promise<SaveState> {
  await requireAdmin();
  const s = (k: string) => String(formData.get(k) ?? "").trim();

  const id = s("id");
  const videoUrl = s("videoUrl");
  const imageUrl = s("imageUrl");
  const price = Number(s("price").replace(/[^\d]/g, ""));
  const category = s("category");

  if (!videoUrl && !imageUrl) return { error: "Cần link video hoặc link ảnh" };
  if (videoUrl && !parseVideoUrl(videoUrl)) return { error: "Link video phải là TikTok hoặc YouTube" };
  if (!price || price < 0) return { error: "Giá không hợp lệ" };
  if (!getCategory(category)) return { error: "Hãy chọn danh mục" };

  const colors = [...new Set(s("colors").split(",").map((x) => x.trim()).filter((x) => getColor(x)))];
  const tags = [...new Set(s("tags").split(",").map((x) => x.trim()).filter(Boolean))];

  const data: Omit<Product, "id" | "createdAt" | "updatedAt"> = {
    name: s("name") || "Sản phẩm chưa đặt tên",
    price,
    category,
    shopId: getShop(s("shopId"))?.id,
    videoUrl: videoUrl || undefined,
    imageUrl: imageUrl || undefined,
    thumbnailUrl: s("thumbnailUrl") || parseVideoUrl(videoUrl)?.thumbnailUrl || undefined,
    description: s("description"),
    size: s("size") || undefined,
    careLevel: (s("careLevel") as CareLevel) || undefined,
    temperament: (s("temperament") as Temperament) || undefined,
    colors: colors.length ? colors : undefined,
    tags: tags.length ? tags : undefined,
    origin: s("origin") || undefined,
    stock: Math.max(0, Math.floor(Number(s("stock") || "1"))),
    status: s("status") === "draft" ? "draft" : "published",
  };

  try {
    if (id) await updateProduct(id, data);
    else await createProduct(data);
  } catch (err) {
    if (!(err instanceof ReadOnlyError)) throw err;
    return { error: "Bản web này chỉ đọc. Hãy sửa trên máy rồi đẩy data/products.json lên." };
  }

  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function removeProduct(formData: FormData) {
  await requireAdmin();
  await deleteProduct(String(formData.get("id")));
  revalidatePath("/", "layout");
}

export async function toggleProductStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const next = String(formData.get("next")) === "draft" ? "draft" : "published";
  await updateProduct(id, { status: next });
  revalidatePath("/", "layout");
}

/* ---------- Đơn hàng ---------- */

export async function setOrderStatus(formData: FormData) {
  await requireAdmin();
  await updateOrderStatus(String(formData.get("id")), String(formData.get("status")) as OrderStatus);
  revalidatePath("/admin/don-hang");
}
