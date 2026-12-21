import type { Product } from "@/lib/types";
import { CARE_LEVEL_LABEL, TEMPERAMENT_LABEL, getColor } from "@/lib/categories";

export function ColorDots({ colors }: { colors?: string[] }) {
  if (!colors?.length) return null;
  return (
    <ul className="flex items-center gap-1.5" aria-label="Màu sắc">
      {colors.map((c) => {
        const col = getColor(c);
        if (!col) return null;
        return (
          <li key={c} title={col.name}>
            <span className="block h-5 w-5 rounded-full ring-1 ring-slate-300" style={{ background: col.swatch }} />
            <span className="sr-only">{col.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function specRows(p: Product): [string, string][] {
  return [
    p.size && ["Kích thước", p.size],
    p.careLevel && ["Độ khó nuôi", CARE_LEVEL_LABEL[p.careLevel]],
    p.temperament && ["Tính cách", TEMPERAMENT_LABEL[p.temperament]],
    p.origin && ["Xuất xứ", p.origin],
  ].filter(Boolean) as [string, string][];
}

export function ProductSpecs({ p }: { p: Product }) {
  const rows = specRows(p);
  if (!rows.length && !p.colors?.length) return null;
  return (
    <dl className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 px-4 py-2.5">
          <dt className="text-mist">{k}</dt>
          <dd className="text-right font-medium text-ink">{v}</dd>
        </div>
      ))}
      {!!p.colors?.length && (
        <div className="flex items-center justify-between gap-4 px-4 py-2.5">
          <dt className="text-mist">Màu sắc</dt>
          <dd>
            <ColorDots colors={p.colors} />
          </dd>
        </div>
      )}
    </dl>
  );
}
