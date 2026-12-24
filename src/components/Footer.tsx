import Link from "next/link";
import { Music2 } from "lucide-react";
import { SHOP_NAME, ZALO_PHONE, zaloLink, TIKTOK_URL } from "@/lib/format";
import { GROUPS } from "@/lib/categories";

export function Footer() {
  return (
    <footer className="footer-ocean mt-10 border-t border-slate-200 pb-20 text-slate-900 md:pb-0">
      <div className="shop-wrap grid gap-8 py-10 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xl font-extrabold text-slate-900">{SHOP_NAME}</p>
          <p className="mt-2 leading-relaxed">Cá cảnh, cây thủy sinh, phụ kiện bể cá. Mỗi sản phẩm đều có video quay thật.</p>
        </div>
        <div>
          <p className="font-bold uppercase text-slate-900">Danh mục</p>
          <ul className="mt-3 space-y-2">
            {GROUPS.map((g) => (
              <li key={g.slug}>
                <Link href={`/nhom/${g.slug}`} className="hover:text-orange-700">{g.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-bold uppercase text-slate-900">Chính sách</p>
          <ul className="mt-3 space-y-2 leading-relaxed">
            <li>Bảo hành cá chết khi nhận: quay video lúc mở hộp để được đổi.</li>
            <li>Thanh toán khi nhận hàng (COD).</li>
            <li>Giao nhanh nội thành.</li>
          </ul>
        </div>
        <div>
          <p className="font-bold uppercase text-slate-900">Liên hệ</p>
          <ul className="mt-3 space-y-2">
            {zaloLink ? (
              <li>
                <a href={zaloLink} target="_blank" rel="noreferrer" className="font-medium text-orange-700 hover:underline">Zalo: {ZALO_PHONE}</a>
              </li>
            ) : (
              <li>Chat Zalo với shop để được tư vấn.</li>
            )}
            {TIKTOK_URL && (
              <li>
                <a href={TIKTOK_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-orange-700">
                  <Music2 size={14} aria-hidden /> TikTok của shop
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <p className="border-t border-slate-300 py-4 text-center text-xs text-slate-500">© {new Date().getFullYear()} {SHOP_NAME}</p>
    </footer>
  );
}
