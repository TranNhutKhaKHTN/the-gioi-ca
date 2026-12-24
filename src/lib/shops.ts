import data from "../../data/shops.json";
import type { Shop } from "./types";

/** Danh sách shop – sửa trực tiếp trong data/shops.json. Sản phẩm gắn với shop qua shopId. */
export const SHOPS: Shop[] = data;

export function getShop(id?: string) {
  return SHOPS.find((s) => s.id === id);
}
