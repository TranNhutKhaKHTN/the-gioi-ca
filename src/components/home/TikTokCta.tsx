import { Music2 } from "lucide-react";
import { SHOP_NAME, TIKTOK_URL } from "@/lib/format";

export function TikTokCta() {
  if (!TIKTOK_URL) return null;
  return (
    <section className="flex flex-col items-center gap-4 rounded-lg bg-slate-900 p-6 text-center text-white sm:flex-row sm:p-8 sm:text-left">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-slate-900">
        <Music2 size={26} aria-hidden />
      </span>
      <div className="flex-1">
        <h2 className="text-xl font-bold sm:text-2xl">Xem cá bơi mỗi ngày trên TikTok</h2>
        <p className="mt-1 text-sm text-slate-300">Theo dõi {SHOP_NAME} để xem cá mới về, mẹo nuôi bể và video quay thật từng chú cá.</p>
      </div>
      <a href={TIKTOK_URL} target="_blank" rel="noreferrer" className="sbtn-gold !px-6 !py-3">Theo dõi TikTok</a>
    </section>
  );
}
