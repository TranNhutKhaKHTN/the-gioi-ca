"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Fish, Search, ShoppingCart } from "lucide-react";
import { GROUPS } from "@/lib/categories";
import { SHOP_NAME, TIKTOK_URL, ZALO_PHONE, zaloLink } from "@/lib/format";
import { useCart } from "./CartProvider";

const HOT = [
  { label: "Betta", href: "/nhom/ca-canh?loai=betta" },
  { label: "Guppy", href: "/nhom/ca-canh?loai=guppy" },
  { label: "Cá vàng", href: "/nhom/ca-canh?loai=ca-vang" },
  { label: "Koi", href: "/nhom/ca-canh?loai=koi" },
  { label: "Rêu", href: "/nhom/cay-thuy-sinh?loai=reu" },
  { label: "Lọc", href: "/nhom/phu-kien?loai=loc" },
];

export function Header() {
  const { count, bump, openDrawer, setSearchOpen } = useCart();
  const path = usePathname();

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      <div className="bg-gradient-to-r from-[#0a56b8] via-[#0b6fd6] to-[#0ea5c6] text-white">
        <div className="shop-wrap hidden items-center justify-between py-1.5 text-xs text-white/90 md:flex">
          <p>Video thật 100% · Bảo hành cá chết khi nhận · Thanh toán khi nhận hàng (COD)</p>
          <div className="flex items-center gap-4">
            {zaloLink && (
              <a href={zaloLink} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">
                Zalo: {ZALO_PHONE}
              </a>
            )}
            {TIKTOK_URL && (
              <a href={TIKTOK_URL} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">
                TikTok
              </a>
            )}
            <Link href="/gio-hang" className="hover:text-white hover:underline">Kiểm tra giỏ hàng</Link>
          </div>
        </div>

        <div className="shop-wrap flex items-center gap-3 py-2.5 sm:gap-6 sm:py-3.5">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={`${SHOP_NAME} – trang chủ`}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-glow">
              <Fish size={22} aria-hidden />
            </span>
            <span className="hidden text-xl font-extrabold tracking-tight sm:block">{SHOP_NAME}</span>
          </Link>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Tìm kiếm"
              className="flex h-10 w-full items-center rounded-md bg-white p-0.5 text-left shadow-sm sm:h-11"
            >
              <span className="flex-1 truncate px-3 text-sm text-slate-400">Tìm cá, cây thủy sinh, phụ kiện…</span>
              <kbd className="mr-2 hidden rounded border border-slate-300 px-1.5 text-[11px] text-slate-400 sm:inline">/</kbd>
              <span className="flex h-full w-12 items-center justify-center rounded bg-gradient-to-r from-[#0a56b8] to-[#0b6fd6] text-white sm:w-16">
                <Search size={18} aria-hidden />
              </span>
            </button>
            <ul className="mt-1.5 hidden gap-4 text-xs text-white/85 md:flex">
              {HOT.map((h) => (
                <li key={h.label}>
                  <Link href={h.href} className="hover:text-white hover:underline">{h.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Giỏ hàng, ${count} sản phẩm`}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/15 sm:mr-2 sm:h-11 sm:w-11"
          >
            <motion.span
              key={bump}
              animate={bump ? { rotate: [0, -16, 14, -8, 0], scale: [1, 1.25, 1] } : undefined}
              transition={{ duration: 0.55 }}
              className="flex"
            >
              <ShoppingCart size={26} aria-hidden />
            </motion.span>
            {count > 0 && (
              <motion.span
                key={`n${count}`}
                initial={{ scale: 0.4 }}
                animate={{ scale: 1 }}
                className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-[#ffd34d] px-1 text-[11px] font-bold text-slate-900"
              >
                {count}
              </motion.span>
            )}
          </button>
        </div>
      </div>

      <nav className="border-b border-slate-200 bg-white" aria-label="Danh mục chính">
        <ul className="shop-wrap no-scrollbar flex gap-1 overflow-x-auto py-1 text-sm">
          <li>
            <Link href="/tim-kiem" className={`block whitespace-nowrap rounded px-3 py-2 font-medium hover:text-glow ${path === "/tim-kiem" ? "text-glow" : "text-slate-700"}`}>
              Tất cả
            </Link>
          </li>
          {GROUPS.map((g) => {
            const on = path === `/nhom/${g.slug}`;
            return (
              <li key={g.slug}>
                <Link
                  href={`/nhom/${g.slug}`}
                  className={`block whitespace-nowrap rounded px-3 py-2 font-medium hover:text-glow ${on ? "text-glow" : "text-slate-700"}`}
                >
                  {g.emoji} {g.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
