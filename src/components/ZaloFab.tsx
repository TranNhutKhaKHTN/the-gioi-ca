"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { zaloLink } from "@/lib/format";

/** Nút Zalo nổi – luôn dễ thấy. Trang sản phẩm trên mobile đã có thanh mua dính đáy nên ẩn ở đó. */
export function ZaloFab() {
  const path = usePathname();
  if (!zaloLink) return null;
  const onProduct = path.startsWith("/san-pham/");
  return (
    <a
      href={zaloLink}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat Zalo với shop"
      className={`fixed bottom-5 right-4 z-30 items-center gap-2 rounded-full bg-[#0068ff] px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(0,104,255,.8)] transition hover:brightness-110 ${onProduct ? "hidden md:flex" : "flex"}`}
    >
      <MessageCircle size={20} aria-hidden />
      <span className="hidden sm:inline">Chat Zalo</span>
    </a>
  );
}
