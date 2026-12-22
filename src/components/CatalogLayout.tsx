"use client";

import { useCallback, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import {
  CARE_LEVEL_LABEL,
  CATEGORIES,
  COLORS,
  GROUPS,
  TEMPERAMENT_LABEL,
  getCategory,
  getColor,
} from "@/lib/categories";
import {
  SIZE_BUCKETS,
  SORT_LABEL,
  parseFilters,
  toQuery,
  type Filters,
  type SortKey,
} from "@/lib/filters";
import { formatVND } from "@/lib/format";
import { Overlay } from "./Overlay";
import { PriceRange } from "./PriceRange";

export interface Facets {
  origins: string[];
  tags: string[];
  priceBound: number;
}

/**
 * Khung danh sách: sidebar lọc (desktop) / bottom sheet (mobile), chip đang chọn, sắp xếp.
 * Toàn bộ trạng thái nằm trên URL; danh sách sản phẩm (children) do server lọc và render.
 */
export function CatalogLayout({
  title,
  subtitle,
  total,
  facets,
  fixedGroup,
  children,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  total: number;
  facets: Facets;
  fixedGroup?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const sp = useSearchParams();
  const [sheet, setSheet] = useState(false);
  const [pending, start] = useTransition();

  const f = parseFilters(Object.fromEntries(sp.entries()), fixedGroup ? { group: fixedGroup } : undefined);

  const push = useCallback(
    (next: Partial<Filters>) => {
      const merged = { ...f, ...next };
      const qs = toQuery(merged, !fixedGroup);
      start(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [f, fixedGroup, pathname, router],
  );
  const toggle = (key: "colors" | "sizes" | "care" | "temper" | "origins" | "tags", v: string) =>
    push({ [key]: f[key].includes(v) ? f[key].filter((x) => x !== v) : [...f[key], v] });

  // ----- chip đang chọn -----
  const chips: { label: string; remove: Partial<Filters> }[] = [];
  if (f.q) chips.push({ label: `“${f.q}”`, remove: { q: undefined } });
  if (!fixedGroup && f.group) chips.push({ label: GROUPS.find((g) => g.slug === f.group)?.name ?? f.group, remove: { group: undefined, cat: undefined } });
  if (f.cat) chips.push({ label: getCategory(f.cat)?.name ?? f.cat, remove: { cat: undefined } });
  if (f.min || f.max)
    chips.push({
      label: f.max ? `${formatVND(f.min ?? 0)} – ${formatVND(f.max)}` : `Từ ${formatVND(f.min ?? 0)}`,
      remove: { min: undefined, max: undefined },
    });
  f.colors.forEach((c) => chips.push({ label: getColor(c)?.name ?? c, remove: { colors: f.colors.filter((x) => x !== c) } }));
  f.sizes.forEach((c) => chips.push({ label: SIZE_BUCKETS.find((s) => s.slug === c)?.name ?? c, remove: { sizes: f.sizes.filter((x) => x !== c) } }));
  f.care.forEach((c) => chips.push({ label: CARE_LEVEL_LABEL[c as keyof typeof CARE_LEVEL_LABEL] ?? c, remove: { care: f.care.filter((x) => x !== c) } }));
  f.temper.forEach((c) => chips.push({ label: TEMPERAMENT_LABEL[c as keyof typeof TEMPERAMENT_LABEL] ?? c, remove: { temper: f.temper.filter((x) => x !== c) } }));
  f.origins.forEach((c) => chips.push({ label: `Xuất xứ: ${c}`, remove: { origins: f.origins.filter((x) => x !== c) } }));
  f.tags.forEach((c) => chips.push({ label: `#${c}`, remove: { tags: f.tags.filter((x) => x !== c) } }));
  if (f.video) chips.push({ label: "Có video", remove: { video: false } });
  if (f.instock) chips.push({ label: "Còn hàng", remove: { instock: false } });

  const clearAll = () => push({ cat: undefined, q: undefined, group: fixedGroup ? f.group : undefined, min: undefined, max: undefined, colors: [], sizes: [], care: [], temper: [], origins: [], tags: [], video: false, instock: false });

  const cats = f.group ? CATEGORIES.filter((c) => c.group === f.group) : CATEGORIES;
  const filterCount = chips.filter((c) => !c.label.startsWith("“")).length;

  const panel = (
    <div className="space-y-1">
      {!fixedGroup && (
        <Section title="Nhóm">
          <div className="flex flex-wrap gap-2">
            {GROUPS.map((g) => (
              <Pill key={g.slug} on={f.group === g.slug} onClick={() => push({ group: f.group === g.slug ? undefined : g.slug, cat: undefined })}>
                {g.name}
              </Pill>
            ))}
          </div>
        </Section>
      )}
      <Section title="Loại">
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <Pill key={c.slug} on={f.cat === c.slug} onClick={() => push({ cat: f.cat === c.slug ? undefined : c.slug })}>
              {c.name}
            </Pill>
          ))}
        </div>
      </Section>
      <Section title="Khoảng giá">
        <PriceRange bound={facets.priceBound} min={f.min ?? 0} max={f.max ?? 0} onCommit={(a, b) => push({ min: a || undefined, max: b || undefined })} />
      </Section>
      <Section title="Màu sắc">
        <div className="flex flex-wrap gap-2.5">
          {COLORS.map((c) => {
            const on = f.colors.includes(c.slug);
            return (
              <button
                key={c.slug}
                type="button"
                title={c.name}
                aria-label={c.name}
                aria-pressed={on}
                onClick={() => toggle("colors", c.slug)}
                className={`relative h-8 w-8 rounded-full ring-1 ring-slate-300 transition ${on ? "scale-110 ring-2 ring-glow shadow-[0_0_14px_rgba(34,229,208,.7)]" : "hover:scale-105"}`}
                style={{ background: c.swatch }}
              >
                {on && <Check size={16} className={`absolute inset-0 m-auto ${c.slug === "trang" || c.slug === "vang" ? "text-white" : "text-white"}`} aria-hidden />}
              </button>
            );
          })}
        </div>
      </Section>
      <Section title="Kích thước">
        <div className="flex flex-wrap gap-2">
          {SIZE_BUCKETS.map((s) => (
            <Pill key={s.slug} on={f.sizes.includes(s.slug)} onClick={() => toggle("sizes", s.slug)}>
              {s.name}
            </Pill>
          ))}
        </div>
      </Section>
      <Section title="Độ khó nuôi">
        <div className="flex flex-wrap gap-2">
          {Object.entries(CARE_LEVEL_LABEL).map(([k, v]) => (
            <Pill key={k} on={f.care.includes(k)} onClick={() => toggle("care", k)}>
              {v}
            </Pill>
          ))}
        </div>
      </Section>
      <Section title="Tính cách">
        <div className="flex flex-wrap gap-2">
          {Object.entries(TEMPERAMENT_LABEL).map(([k, v]) => (
            <Pill key={k} on={f.temper.includes(k)} onClick={() => toggle("temper", k)}>
              {v}
            </Pill>
          ))}
        </div>
      </Section>
      {facets.origins.length > 0 && (
        <Section title="Xuất xứ">
          <div className="flex flex-wrap gap-2">
            {facets.origins.map((o) => (
              <Pill key={o} on={f.origins.includes(o)} onClick={() => toggle("origins", o)}>
                {o}
              </Pill>
            ))}
          </div>
        </Section>
      )}
      {facets.tags.length > 0 && (
        <Section title="Đặc điểm">
          <div className="flex flex-wrap gap-2">
            {facets.tags.map((t) => (
              <Pill key={t} on={f.tags.includes(t)} onClick={() => toggle("tags", t)}>
                #{t}
              </Pill>
            ))}
          </div>
        </Section>
      )}
      <Section title="Khác" open>
        <div className="space-y-2">
          <Switch on={f.video} onClick={() => push({ video: !f.video })}>Có video</Switch>
          <Switch on={f.instock} onClick={() => push({ instock: !f.instock })}>Còn hàng</Switch>
        </div>
      </Section>
    </div>
  );

  return (
    <div>
      <div className="mb-3">
        <h1 className="text-xl font-extrabold sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-mist">{subtitle}</p>}
      </div>

      <div>
        {/* TẠM ẨN BỘ LỌC (sidebar desktop) – bỏ comment để bật lại
        <aside className="hidden lg:block" aria-label="Bộ lọc">
          <div className="scard sticky top-36 max-h-[calc(100svh-10rem)] overflow-y-auto p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-bold uppercase">Bộ lọc</h2>
              {chips.length > 0 && (
                <button type="button" onClick={clearAll} className="text-xs text-glow hover:underline">
                  Xoá tất cả
                </button>
              )}
            </div>
            {panel}
          </div>
        </aside>
        */}

        <div className={`min-w-0 transition-opacity ${pending ? "opacity-60" : ""}`}>
          <div className="scard mb-3 flex flex-wrap items-center gap-2 bg-slate-100/70 px-3 py-2.5">
            {/* TẠM ẨN nút Bộ lọc mobile
            <button type="button" onClick={() => setSheet(true)} className="sbtn-ghost !bg-white lg:hidden">
              <SlidersHorizontal size={16} aria-hidden /> Bộ lọc
              {filterCount > 0 && <span className="rounded-full bg-glow px-1.5 text-xs font-bold text-white">{filterCount}</span>}
            </button>
            */}
            <span className="hidden text-sm text-slate-500 sm:inline">Sắp xếp theo</span>
            {(["moi", "sap-het"] as SortKey[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={f.sort === k}
                onClick={() => push({ sort: k })}
                className={`rounded px-3 py-1.5 text-sm transition ${f.sort === k ? "bg-glow text-white" : "bg-white text-slate-800 hover:text-glow"}`}
              >
                {SORT_LABEL[k]}
              </button>
            ))}
            <label className="relative">
              <span className="sr-only">Sắp xếp theo giá</span>
              <select
                value={f.sort === "gia-tang" || f.sort === "gia-giam" ? f.sort : ""}
                onChange={(e) => e.target.value && push({ sort: e.target.value as SortKey })}
                className={`appearance-none rounded py-1.5 pl-3 pr-8 text-sm outline-none ${f.sort.startsWith("gia") ? "bg-glow text-white" : "bg-white text-slate-800"}`}
              >
                <option value="" disabled>Giá</option>
                <option value="gia-tang">Giá: Thấp đến Cao</option>
                <option value="gia-giam">Giá: Cao đến Thấp</option>
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 opacity-70" aria-hidden />
            </label>
            <p className="ml-auto text-sm text-slate-500" aria-live="polite">
              <b className="text-slate-800">{total}</b> sản phẩm
            </p>
          </div>

          {chips.length > 0 && (
            <ul className="mb-3 flex flex-wrap items-center gap-2" aria-label="Bộ lọc đang chọn">
              {chips.map((c, i) => (
                <li key={c.label + i}>
                  <button type="button" onClick={() => push(c.remove)} className="chip chip-on" aria-label={`Bỏ lọc ${c.label}`}>
                    {c.label} <X size={13} aria-hidden />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={clearAll} className="px-2 text-xs text-mist underline hover:text-ink">
                  Xoá tất cả
                </button>
              </li>
            </ul>
          )}

          {children}
        </div>
      </div>

      {/* TẠM ẨN bottom sheet bộ lọc
      <Overlay open={sheet} onClose={() => setSheet(false)} side="bottom" label="Bộ lọc sản phẩm" hideClose className="flex flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <h2 className="text-lg font-bold">Bộ lọc</h2>
          <button type="button" onClick={() => setSheet(false)} aria-label="Đóng bộ lọc" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100">
            <X size={18} aria-hidden />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-3">{panel}</div>
        <div className="sticky bottom-0 flex gap-2 border-t border-slate-200 bg-white p-4">
          <button type="button" onClick={clearAll} className="sbtn-ghost" disabled={!chips.length}>
            Xoá tất cả
          </button>
          <button type="button" onClick={() => setSheet(false)} data-autofocus className="sbtn-gold flex-1">
            Xem {total} kết quả
          </button>
        </div>
      </Overlay>
      */}
    </div>
  );
}

function Section({ title, children, open = true }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-slate-200 py-3 last:border-0">
      <summary className="flex cursor-pointer list-none items-center justify-between py-1 text-sm font-semibold text-ink">
        {title}
        <ChevronDown size={16} className="text-mist transition group-open:rotate-180" aria-hidden />
      </summary>
      <div className="pb-1 pt-3">{children}</div>
    </details>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`chip !py-2 ${on ? "chip-on" : ""}`}>
      {children}
    </button>
  );
}

function Switch({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} className="flex w-full items-center justify-between rounded-xl px-1 py-1.5 text-sm text-ink">
      {children}
      <span className={`relative h-6 w-11 rounded-full transition ${on ? "bg-glow" : "bg-slate-200"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}

export function FilterLinkChip({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="chip">
      {children}
    </Link>
  );
}
