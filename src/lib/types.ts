export type CareLevel = "de" | "trung-binh" | "kho";
export type Temperament = "hien" | "ban-hung-du" | "du";
export type ProductStatus = "draft" | "published";

export interface Product {
  id: string;
  name: string;
  price: number; // VND
  category: string; // slug trong categories.ts
  shopId?: string; // id trong data/shops.json
  videoUrl?: string; // link TikTok / YouTube gốc
  imageUrl?: string; // ảnh (dùng cho phụ kiện không có video)
  thumbnailUrl?: string; // ảnh đại diện lấy từ video
  description: string;
  size?: string; // vd "4-5 cm"
  careLevel?: CareLevel;
  temperament?: Temperament;
  colors?: string[]; // slug màu, xem COLORS trong categories.ts
  tags?: string[]; // vd "halfmoon", "dễ nuôi cho người mới"
  origin?: string; // vd "Thái", "Indo", "Nội địa"
  stock: number;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * "Khuôn" dữ liệu mà người bán điền – và cũng là thứ công cụ quét
 * (src/lib/scanner) phải trả về. Mọi trường đều có thể thiếu.
 */
export type ProductDraft = Partial<
  Pick<
    Product,
    | "name"
    | "category"
    | "description"
    | "size"
    | "careLevel"
    | "temperament"
    | "thumbnailUrl"
    | "colors"
    | "tags"
    | "origin"
  >
>;

export type OrderStatus = "moi" | "dang-giao" | "hoan-thanh" | "huy";

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  customer: {
    name: string;
    phone: string;
    address: string;
    note?: string;
  };
  total: number;
  status: OrderStatus;
  createdAt: string;
}

/** Shop bán cá – data/shops.json */
export interface Shop {
  id: string; // dùng trong link /shop/<id>
  name: string;
  description: string;
  area: string;
  coverUrl?: string;
  avatarUrl?: string;
  zalo?: string; // số Zalo, không dấu cách; bỏ trống thì ẩn nút
}

/** Tài khoản khách mua hàng */
export interface User {
  id: string;
  name: string;
  phone: string; // đã chuẩn hoá, vd "0901234567"
  passwordHash: string; // "salt:hash" (scrypt)
  createdAt: string;
}

export interface DB {
  products: Product[];
  orders: Order[];
  users?: User[]; // db.json cũ chưa có trường này
}
