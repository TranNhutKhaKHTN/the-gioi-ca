"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { Product } from "@/lib/types";
import { parseVideoUrl, playEmbedUrl } from "@/lib/video";
import { ProductThumb } from "./ProductThumb";

/**
 * Facade: chỉ hiện ảnh + nút play, bấm mới tải iframe (nhẹ trang).
 * Lấp đầy khung cha – cha quyết định tỉ lệ khung.
 */
export function VideoFacade({ p, className = "" }: { p: Product; className?: string }) {
  const [play, setPlay] = useState(false);
  const v = parseVideoUrl(p.videoUrl);

  if (!v) return <ProductThumb p={p} className={`h-full w-full object-cover ${className}`} />;
  if (play)
    return (
      <iframe
        src={playEmbedUrl(v)}
        className={`h-full w-full ${className}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title={`Video ${p.name}`}
      />
    );
  return (
    <button
      type="button"
      onClick={() => setPlay(true)}
      aria-label={`Phát video ${p.name}`}
      className={`group relative block h-full w-full overflow-hidden bg-black ${className}`}
    >
      <ProductThumb p={p} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
      <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-glow/90 text-white shadow-[0_0_40px_rgba(34,229,208,.7)] transition group-hover:scale-110">
        <Play size={26} fill="currentColor" className="ml-1" aria-hidden />
      </span>
      <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
        Video thật 100%
      </span>
    </button>
  );
}
