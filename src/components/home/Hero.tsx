import Link from "next/link";
import { Sparkles } from "lucide-react";

/** Bong bóng: vị trí/kích thước theo chỉ số (không random) để SSR và client khớp nhau. */
const BUBBLES = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 6 + ((i * 13) % 22),
  dur: 9 + ((i * 7) % 10),
  delay: -((i * 5) % 14),
  drift: ((i * 17) % 40) - 20,
}));

const PHOTOS = [
  { src: "/fish/mau-betta1.jpg", cls: "left-[2%] top-12 w-[42%] -rotate-6", delay: 0, label: "Betta" },
  { src: "/fish/mau-ranchu2.jpg", cls: "right-[3%] top-0 w-[42%] rotate-4", delay: 0.6, label: "Ranchu" },
  { src: "/fish/mau-guppy1.jpg", cls: "left-[30%] bottom-0 w-[42%] rotate-2", delay: 1.2, label: "Guppy" },
];

export function Hero() {
  return (
    <section className="ocean relative overflow-hidden text-white">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            className="bubble"
            style={{ left: `${b.left}%`, width: b.size, height: b.size, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, ["--drift" as string]: `${b.drift}px` }}
          />
        ))}
        <svg className="swim swim-1" width="64" height="34" viewBox="0 0 64 34" fill="currentColor"><path d="M0 17C10 4 26 0 40 8l16-8v34l-16-8C26 34 10 30 0 17z" /></svg>
        <svg className="swim swim-2" width="40" height="22" viewBox="0 0 64 34" fill="currentColor"><path d="M0 17C10 4 26 0 40 8l16-8v34l-16-8C26 34 10 30 0 17z" /></svg>
      </div>

      <div className="shop-wrap relative grid items-center gap-8 pb-24 pt-8 sm:pb-28 sm:pt-12 lg:grid-cols-[1.1fr_1fr] lg:gap-4 lg:pb-32 lg:pt-16">
        <div>
          <span
            className="rise inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold backdrop-blur sm:text-sm" style={{ animationDelay: "0s" }}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
            </span>
            Cá mới về mỗi ngày · Video quay thật
          </span>

          <h1
            className="rise mt-4 text-[2.1rem] font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.4rem]" style={{ animationDelay: "0.08s" }}
          >
            Mang cả <span className="text-[#fde68a]">đại dương</span>
            <br /> về bể nhà bạn
          </h1>

          <p
            className="rise mt-4 max-w-lg text-sm text-white/80 sm:text-lg" style={{ animationDelay: "0.16s" }}
          >
            Betta, guppy, cá vàng, thủy sinh… tuyển chọn kỹ, xem video thật từng chú cá trước khi chốt. Chết khi nhận – đổi ngay.
          </p>

          <div
            className="rise mt-6 flex flex-wrap gap-3" style={{ animationDelay: "0.24s" }}
          >
            <Link href="/nhom/ca-canh" className="hero-cta">
              Khám phá cá cảnh <span aria-hidden>→</span>
            </Link>
            <Link href="/#combo" className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3 text-sm font-bold backdrop-blur transition hover:bg-white/20">
              <Sparkles size={16} aria-hidden /> Combo người mới
            </Link>
          </div>

          <ul
            className="rise mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/75 sm:text-sm" style={{ animationDelay: "0.5s" }}
          >
            <li>✓ Video thật 100%</li>
            <li>✓ Bảo hành cá chết</li>
            <li>✓ Thanh toán COD</li>
          </ul>
        </div>

        <div className="relative mx-auto h-[250px] w-full max-w-[360px] sm:h-[360px] sm:max-w-[460px] lg:h-[420px] lg:max-w-none">
          <div className="absolute inset-6 rounded-full bg-orange-300/20 blur-3xl" aria-hidden />
          {PHOTOS.map((p, i) => (
            <div key={p.src} className={`rise absolute ${p.cls}`} style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
              <div className="float-y overflow-hidden rounded-3xl border-[3px] border-white/70 shadow-[0_20px_50px_-12px_rgba(0,20,60,0.7)]" style={{ animationDelay: `${p.delay}s` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={p.label} className="aspect-[4/5] w-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
                <span className="absolute bottom-2 left-2 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur">{p.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <svg className="absolute inset-x-0 bottom-[-1px] w-full text-[#f3f5f8]" viewBox="0 0 1440 90" preserveAspectRatio="none" height="70" aria-hidden>
        <path className="wave-a" fill="currentColor" fillOpacity=".45" d="M0 50c120-30 240-30 360 0s240 30 360 0 240-30 360 0 240 30 360 0v40H0z" />
        <path fill="currentColor" d="M0 64c160-34 320-34 480 0s320 34 480 0 320-34 480 0v26H0z" />
      </svg>
    </section>
  );
}
