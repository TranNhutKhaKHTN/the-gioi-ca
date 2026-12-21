export interface Category {
  slug: string;
  name: string;
  group: string; // slug của nhóm lớn
}

export interface CategoryGroup {
  slug: string;
  name: string;
  emoji: string;
}

/** Nhóm lớn hiển thị trên menu */
export const GROUPS: CategoryGroup[] = [
  { slug: "ca-canh", name: "Cá cảnh", emoji: "🐟" },
  { slug: "cay-thuy-sinh", name: "Cây thủy sinh", emoji: "🌿" },
  { slug: "phu-kien", name: "Phụ kiện", emoji: "🔧" },
  { slug: "trang-tri", name: "Trang trí", emoji: "🪨" },
  { slug: "thuc-an-thuoc", name: "Thức ăn & thuốc", emoji: "🥣" },
];

/** Danh mục chi tiết – sản phẩm gắn vào 1 danh mục này. Sửa tự do. */
export const CATEGORIES: Category[] = [
  { slug: "betta", name: "Cá Betta", group: "ca-canh" },
  { slug: "guppy", name: "Cá Guppy", group: "ca-canh" },
  { slug: "ca-vang", name: "Cá Vàng", group: "ca-canh" },
  { slug: "koi", name: "Cá Koi", group: "ca-canh" },
  { slug: "ca-dia", name: "Cá Dĩa", group: "ca-canh" },
  { slug: "ca-nho-thuy-sinh", name: "Cá nhỏ thủy sinh", group: "ca-canh" },
  { slug: "tep-oc", name: "Tép & Ốc", group: "ca-canh" },

  { slug: "cay-tien-canh", name: "Cây tiền cảnh", group: "cay-thuy-sinh" },
  { slug: "cay-trung-hau-canh", name: "Cây trung & hậu cảnh", group: "cay-thuy-sinh" },
  { slug: "reu", name: "Rêu", group: "cay-thuy-sinh" },

  { slug: "be-ca", name: "Bể cá", group: "phu-kien" },
  { slug: "loc", name: "Lọc", group: "phu-kien" },
  { slug: "den", name: "Đèn", group: "phu-kien" },
  { slug: "oxy-suoi-co2", name: "Oxy, sưởi, CO2", group: "phu-kien" },

  { slug: "da-lua", name: "Đá & Lũa", group: "trang-tri" },
  { slug: "nen", name: "Phân nền & Sỏi", group: "trang-tri" },
  { slug: "tieu-canh", name: "Tiểu cảnh", group: "trang-tri" },

  { slug: "thuc-an", name: "Thức ăn", group: "thuc-an-thuoc" },
  { slug: "thuoc", name: "Thuốc & vi sinh", group: "thuc-an-thuoc" },
];

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getGroup(slug: string) {
  return GROUPS.find((g) => g.slug === slug);
}

export function categoriesInGroup(groupSlug: string) {
  return CATEGORIES.filter((c) => c.group === groupSlug);
}

export const CARE_LEVEL_LABEL = {
  de: "Dễ nuôi",
  "trung-binh": "Trung bình",
  kho: "Khó nuôi",
} as const;

export const TEMPERAMENT_LABEL = {
  hien: "Hiền, nuôi chung được",
  "ban-hung-du": "Hơi hung dữ",
  du: "Hung dữ, nên nuôi riêng",
} as const;

/** Màu sắc dùng cho bộ lọc (chấm màu). `swatch` là nền CSS của chấm. */
export const COLORS = [
  { slug: "do", name: "Đỏ", swatch: "#ef4444" },
  { slug: "cam", name: "Cam", swatch: "#f97316" },
  { slug: "vang", name: "Vàng", swatch: "#facc15" },
  { slug: "xanh-la", name: "Xanh lá", swatch: "#22c55e" },
  { slug: "xanh", name: "Xanh dương", swatch: "#3b82f6" },
  { slug: "tim", name: "Tím", swatch: "#a855f7" },
  { slug: "trang", name: "Trắng", swatch: "#f8fafc" },
  { slug: "den", name: "Đen", swatch: "#1e293b" },
  {
    slug: "da-sac",
    name: "Đa sắc",
    swatch: "conic-gradient(#ef4444,#facc15,#22c55e,#3b82f6,#a855f7,#ef4444)",
  },
] as const;

export function getColor(slug: string) {
  return COLORS.find((c) => c.slug === slug);
}

export const ORIGIN_SUGGESTIONS = ["Thái", "Indo", "Nội địa", "Nhật", "Singapore"];
export const TAG_SUGGESTIONS = [
  "halfmoon",
  "plakat",
  "dễ nuôi cho người mới",
  "nuôi bể cộng đồng",
  "nuôi đàn",
  "không cần CO2",
];
export const BEGINNER_TAG = "dễ nuôi cho người mới";
