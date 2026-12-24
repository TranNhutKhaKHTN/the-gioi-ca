/* eslint-disable @next/next/no-img-element */
import { Store } from "lucide-react";
import type { Shop } from "@/lib/types";

export function ShopAvatar({ shop, className = "" }: { shop: Shop; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-orange-100 text-glow shadow ${className}`}>
      {shop.avatarUrl ? <img src={shop.avatarUrl} alt="" className="h-full w-full object-cover" /> : <Store size={28} aria-hidden />}
    </span>
  );
}
