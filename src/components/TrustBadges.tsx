import { Banknote, ShieldCheck, Truck, Video } from "lucide-react";

export const TRUST = [
  { icon: Video, title: "Video thật 100%", note: "Cá nào cũng có video quay thật" },
  { icon: ShieldCheck, title: "Bảo hành cá chết khi nhận", note: "Quay video mở hộp để được đổi" },
  { icon: Banknote, title: "Thanh toán COD", note: "Nhận hàng rồi mới thanh toán" },
  { icon: Truck, title: "Giao nhanh nội thành", note: "Đóng gói oxy, giữ cá khoẻ" },
] as const;

/** compact: hàng chip nhỏ (trang sản phẩm); mặc định: dải 4 ô như sàn TMĐT */
export function TrustBadges({ compact }: { compact?: boolean }) {
  if (compact) {
    return (
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        {TRUST.map(({ icon: I, title }) => (
          <li key={title} className="flex items-center gap-1.5 text-xs text-slate-600">
            <I size={15} className="text-glow" aria-hidden /> {title}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="scard grid grid-cols-2 divide-slate-200 lg:grid-cols-4 lg:divide-x">
      {TRUST.map(({ icon: I, title, note }) => (
        <li key={title} className="flex items-center gap-3 p-3 sm:p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-glow/10 text-glow">
            <I size={20} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800">{title}</p>
            <p className="hidden text-xs text-slate-500 sm:block">{note}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
