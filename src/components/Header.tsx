"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Fish, Search, ShoppingCart } from "lucide-react";
import { SHOP_NAME, TIKTOK_URL } from "@/lib/format";
import { logoutUser } from "@/app/(tai-khoan)/actions";
import { useCart } from "./CartProvider";

const HOT = [
  { label: "Betta", href: "/nhom/ca-canh?loai=betta" },
  { label: "Guppy", href: "/nhom/ca-canh?loai=guppy" },
  { label: "Cá vàng", href: "/nhom/ca-canh?loai=ca-vang" },
  { label: "Koi", href: "/nhom/ca-canh?loai=koi" },
  { label: "Rêu", href: "/nhom/cay-thuy-sinh?loai=reu" },
  { label: "Lọc", href: "/nhom/phu-kien?loai=loc" },
];

export function Header({ userName }: { userName?: string }) {
  const { count, bump, openDrawer, setSearchOpen } = useCart();

  return (
    <header className="sticky top-0 z-40">
      <div className="header-glass text-white">
        <div className="shop-wrap flex items-center justify-between gap-4 py-1.5 text-xs text-white/90">
          <Link href="/shop" className="whitespace-nowrap hover:text-white hover:underline">Danh sách shop</Link>
          <div className="flex min-w-0 items-center gap-4 whitespace-nowrap">
            {TIKTOK_URL && (
              <a href={TIKTOK_URL} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">
                TikTok
              </a>
            )}
            {userName ? (
              <>
                <span className="max-w-[130px] truncate sm:max-w-[200px]">Xin chào, {userName}</span>
                <form action={logoutUser}>
                  <button className="cursor-pointer hover:text-white hover:underline">Đăng xuất</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/dang-nhap" className="hover:text-white hover:underline">Đăng nhập</Link>
                <Link href="/dang-ky" className="hover:text-white hover:underline">Đăng ký</Link>
              </>
            )}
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
              className="flex h-10 w-full items-center rounded-full bg-white p-1 text-left shadow-sm sm:h-11"
            >
              <span className="flex-1 truncate px-3 text-sm text-slate-400">Tìm cá, cây thủy sinh, phụ kiện…</span>
              <kbd className="mr-2 hidden rounded border border-slate-300 px-1.5 text-[11px] text-slate-400 sm:inline">/</kbd>
              <span className="flex h-full w-12 items-center justify-center rounded-full bg-[#f35f29] text-white sm:w-16">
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
    </header>
  );
}
