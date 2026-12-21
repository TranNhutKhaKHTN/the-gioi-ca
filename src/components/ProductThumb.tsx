"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import type { Product } from "@/lib/types";
import { getCategory, getGroup } from "@/lib/categories";

const TONES: Record<string, string> = {
  "ca-canh": "from-[#d6efff] via-[#bfe3fb] to-[#9fd2f3]",
  "cay-thuy-sinh": "from-[#d9f5e3] via-[#bfeccf] to-[#9fdfb8]",
  "phu-kien": "from-[#e3e8fb] via-[#d0d8f6] to-[#b9c4ee]",
  "trang-tri": "from-[#f3e8d9] via-[#ebdcc4] to-[#ddc9a8]",
  "thuc-an-thuoc": "from-[#fdf1cf] via-[#fbe6a8] to-[#f5d783]",
};

/** Ảnh sản phẩm; nếu ảnh lỗi (vd thumbnail TikTok hết hạn) thì hiện nền gradient + icon thay thế */
export function ProductThumb({ p, className = "" }: { p: Product; className?: string }) {
  const src = p.imageUrl || p.thumbnailUrl;
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return (
      <img
        src={src}
        alt={p.name}
        className={className}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
      />
    );
  }
  const group = getGroup(getCategory(p.category)?.group ?? "");
  return (
    <div
      role="img"
      aria-label={p.name}
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${TONES[group?.slug ?? "ca-canh"] ?? TONES["ca-canh"]} ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.7),transparent_60%)]" />
      <span className="relative text-6xl drop-shadow-[0_8px_16px_rgba(15,60,110,0.25)] sm:text-7xl">
        {group?.emoji ?? "🐟"}
      </span>
    </div>
  );
}
