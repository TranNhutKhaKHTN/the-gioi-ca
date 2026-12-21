"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  { tone: "from-[#0a56b8] via-[#0b6fd6] to-[#0ea5c6]", title: "Cá mới về mỗi ngày", sub: "Xem video quay thật từng chú cá – thấy là mê, chọn là chốt.", cta: "Xem cá mới về", href: "/nhom/ca-canh", art: "🐠", photo: "/fish/mau-betta1.jpg" },
  { tone: "from-[#0f766e] via-[#0d9488] to-[#22c55e]", title: "Combo cho người mới nuôi", sub: "Loài dễ nuôi, vật tư cần thiết – bắt đầu bể đầu tiên không lo sai bước.", cta: "Xem combo", href: "/#combo", art: "🌿", photo: "/fish/banner-thuy-sinh.jpg" },
  { tone: "from-[#3730a3] via-[#4f46e5] to-[#0b6fd6]", title: "Bảo hành cá chết khi nhận", sub: "Quay video lúc mở hộp để được đổi. Thanh toán COD, giao nhanh nội thành.", cta: "Mua sắm ngay", href: "/tim-kiem", art: "🛡️", photo: "/fish/mau-ca-vang1.jpg" },
];

export function Banner() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, [paused]);

  const go = (d: number) => setI((x) => (x + d + SLIDES.length) % SLIDES.length);

  return (
    <div
      className="group relative overflow-hidden rounded-lg"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Ưu điểm của shop"
    >
      <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
        {SLIDES.map((s, idx) => (
          <div key={s.title} className={`relative flex min-h-[170px] w-full shrink-0 items-center bg-gradient-to-r p-5 text-white sm:min-h-[260px] sm:p-10 ${s.tone}`} aria-hidden={idx !== i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.photo} alt="" loading={idx === 0 ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover" />
            {/* lớp đen mờ dần: 60% bên trái → 0% bên phải, giúp chữ dễ đọc */}
            <span className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/0" aria-hidden />
            <div className="relative max-w-[68%] sm:max-w-md">
              <h2 className="text-2xl font-extrabold leading-tight sm:text-4xl">{s.title}</h2>
              <p className="mt-2 text-sm text-white/90 sm:mt-3 sm:text-base">{s.sub}</p>
              <Link href={s.href} tabIndex={idx === i ? 0 : -1} className="mt-4 inline-flex rounded-md bg-white px-5 py-2 text-sm font-bold text-glow shadow transition hover:bg-slate-100 sm:mt-6">
                {s.cta}
              </Link>
            </div>
          </div>
        ))}
      </div>
      <button type="button" aria-label="Banner trước" onClick={() => go(-1)} className="absolute left-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white opacity-0 transition hover:bg-black/50 group-hover:opacity-100 sm:flex">
        <ChevronLeft size={22} aria-hidden />
      </button>
      <button type="button" aria-label="Banner sau" onClick={() => go(1)} className="absolute right-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white opacity-0 transition hover:bg-black/50 group-hover:opacity-100 sm:flex">
        <ChevronRight size={22} aria-hidden />
      </button>
      <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
        {SLIDES.map((s, idx) => (
          <button key={s.title} type="button" aria-label={`Banner ${idx + 1}`} aria-current={idx === i} onClick={() => setI(idx)} className={`h-1.5 rounded-full transition-all ${idx === i ? "w-6 bg-white" : "w-1.5 bg-white/60"}`} />
        ))}
      </div>
    </div>
  );
}
