export function formatVND(n: number) {
  return new Intl.NumberFormat("vi-VN").format(n) + "₫";
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

export const SHOP_NAME = process.env.NEXT_PUBLIC_SHOP_NAME || "Bể Xanh Aquarium";
export const ZALO_PHONE = process.env.NEXT_PUBLIC_ZALO_PHONE || "";
export const zaloLink = ZALO_PHONE ? `https://zalo.me/${ZALO_PHONE}` : null;
export const TIKTOK_URL = process.env.NEXT_PUBLIC_TIKTOK_URL || "";
