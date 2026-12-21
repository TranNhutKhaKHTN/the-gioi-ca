"use client";

import { useEffect, useState } from "react";
import { formatVND } from "@/lib/format";
import { QUICK_PRICES } from "@/lib/filters";

/** Thanh trượt giá 2 đầu; chỉ đổi URL khi thả tay (tránh tải lại liên tục). */
export function PriceRange({
  bound,
  min,
  max,
  onCommit,
}: {
  bound: number;
  min: number;
  max: number; // 0 = không giới hạn
  onCommit: (min: number, max: number) => void;
}) {
  const step = 10000;
  const [lo, setLo] = useState(min);
  const [hi, setHi] = useState(max || bound);
  useEffect(() => {
    setLo(min);
    setHi(max || bound);
  }, [min, max, bound]);

  const pct = (v: number) => (v / bound) * 100;
  const commit = (a = lo, b = hi) => onCommit(a <= 0 ? 0 : a, b >= bound ? 0 : b);

  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold text-gold">{formatVND(lo)}</span>
        <span className="text-mist">–</span>
        <span className="font-semibold text-gold">{hi >= bound ? `${formatVND(bound)}+` : formatVND(hi)}</span>
      </div>
      <div className="relative mx-2 mt-4 h-5">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-slate-100" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gradient-to-r from-glow to-glow-2"
          style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }}
        />
        <input
          type="range"
          className="range-dual"
          min={0}
          max={bound}
          step={step}
          value={lo}
          aria-label="Giá thấp nhất"
          onChange={(e) => setLo(Math.min(Number(e.target.value), hi - step))}
          onPointerUp={() => commit()}
          onKeyUp={() => commit()}
        />
        <input
          type="range"
          className="range-dual"
          min={0}
          max={bound}
          step={step}
          value={hi}
          aria-label="Giá cao nhất"
          onChange={(e) => setHi(Math.max(Number(e.target.value), lo + step))}
          onPointerUp={() => commit()}
          onKeyUp={() => commit()}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_PRICES.map((q) => {
          const on = min === q.min && max === q.max;
          return (
            <button
              key={q.label}
              type="button"
              className={`chip ${on ? "chip-on" : ""}`}
              aria-pressed={on}
              onClick={() => (on ? onCommit(0, 0) : onCommit(q.min, q.max))}
            >
              {q.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
