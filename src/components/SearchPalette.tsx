"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, TrendingUp } from "lucide-react";
import { CATEGORIES, TAG_SUGGESTIONS } from "@/lib/categories";
import { formatVND } from "@/lib/format";
import { Overlay } from "./Overlay";
import { useCart } from "./CartProvider";

interface Hit {
  id: string;
  name: string;
  price: number;
  thumb: string | null;
  stock: number;
  category: string;
}

const POPULAR = ["betta", "guppy", "ca-vang", "koi", "reu", "tep-oc"].map((s) => CATEGORIES.find((c) => c.slug === s)!).filter(Boolean);

export function SearchPalette() {
  const { searchOpen, setSearchOpen } = useCart();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const close = () => setSearchOpen(false);

  // Phím tắt: "/" hoặc Ctrl/Cmd+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      } else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  // Gợi ý có debounce, không phân biệt dấu (server dùng normalize)
  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setHits([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const data = await res.json();
        setHits(data.items ?? []);
        setActive(-1);
      } catch {
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => input.current?.focus(), 60);
    else {
      setQ("");
      setActive(-1);
    }
  }, [searchOpen]);

  const go = (href: string) => {
    close();
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" && hits.length) {
      e.preventDefault();
      setActive((a) => (a + 1) % hits.length);
    } else if (e.key === "ArrowUp" && hits.length) {
      e.preventDefault();
      setActive((a) => (a <= 0 ? hits.length - 1 : a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && hits[active]) go(`/san-pham/${hits[active].id}`);
      else if (q.trim()) go(`/tim-kiem?q=${encodeURIComponent(q.trim())}`);
    }
  };

  return (
    <Overlay open={searchOpen} onClose={close} side="top" label="Tìm kiếm sản phẩm" hideClose>
      <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
        <Search size={20} className="text-glow" aria-hidden />
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Tìm cá, cây, phụ kiện… (không cần gõ dấu)"
          aria-label="Từ khoá tìm kiếm"
          role="combobox"
          aria-expanded={hits.length > 0}
          aria-controls="search-hits"
          className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-mist/70"
          data-autofocus
        />
        <button type="button" onClick={close} className="rounded-md border border-slate-200 px-2 py-1 text-xs text-mist hover:text-ink">
          Esc
        </button>
      </div>

      <div className="max-h-[65svh] overflow-y-auto p-3">
        {q.trim() ? (
          hits.length > 0 ? (
            <ul id="search-hits" role="listbox" className="space-y-1">
              {hits.map((h, i) => (
                <li key={h.id} role="option" aria-selected={i === active}>
                  <button
                    type="button"
                    onClick={() => go(`/san-pham/${h.id}`)}
                    onMouseEnter={() => setActive(i)}
                    className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left transition ${i === active ? "bg-slate-100" : "hover:bg-slate-50"}`}
                  >
                    <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                      {h.thumb ? (
                        <img src={h.thumb} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                      ) : (
                        <span className="flex h-full items-center justify-center text-xl">🐟</span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-1 text-sm font-medium">{h.name}</span>
                      <span className="text-xs text-mist">{h.stock <= 0 ? "Hết hàng" : "Còn hàng"}</span>
                    </span>
                    <span className="font-display font-bold text-gold">{formatVND(h.price)}</span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => go(`/tim-kiem?q=${encodeURIComponent(q.trim())}`)}
                  className="w-full rounded-2xl p-3 text-center text-sm font-medium text-glow hover:bg-slate-50"
                >
                  Xem tất cả kết quả cho “{q.trim()}” →
                </button>
              </li>
            </ul>
          ) : (
            <p className="p-6 text-center text-sm text-mist">
              {loading ? "Đang tìm…" : (
                <>
                  Không thấy kết quả cho “{q.trim()}”.{" "}
                  <button type="button" className="text-glow underline" onClick={() => go("/tim-kiem")}>
                    Xem tất cả sản phẩm
                  </button>
                </>
              )}
            </p>
          )
        ) : (
          <div className="space-y-5 p-2">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-mist">
                <TrendingUp size={14} aria-hidden /> Tìm nhiều
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((c) => (
                  <button key={c.slug} type="button" className="chip" onClick={() => go(`/nhom/${c.group}?loai=${c.slug}`)}>
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-mist">Gợi ý theo đặc điểm</p>
              <div className="flex flex-wrap gap-2">
                {TAG_SUGGESTIONS.map((t) => (
                  <button key={t} type="button" className="chip" onClick={() => go(`/tim-kiem?tag=${encodeURIComponent(t)}`)}>
                    #{t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </Overlay>
  );
}
