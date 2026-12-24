"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { saveProduct } from "@/app/admin/actions";
import { CARE_LEVEL_LABEL, CATEGORIES, COLORS, GROUPS, ORIGIN_SUGGESTIONS, TAG_SUGGESTIONS, TEMPERAMENT_LABEL } from "@/lib/categories";
import { SHOPS } from "@/lib/shops";
import { parseVideoUrl } from "@/lib/video";
import type { Product, ProductDraft } from "@/lib/types";

type Fields = {
  videoUrl: string;
  imageUrl: string;
  price: string;
  name: string;
  category: string;
  shopId: string;
  description: string;
  size: string;
  careLevel: string;
  temperament: string;
  colors: string; // slug, cách nhau bằng dấu phẩy
  tags: string; // cách nhau bằng dấu phẩy
  origin: string;
  thumbnailUrl: string;
  stock: string;
  status: string;
};

function initial(p?: Product): Fields {
  return {
    videoUrl: p?.videoUrl ?? "",
    imageUrl: p?.imageUrl ?? "",
    price: p ? String(p.price) : "",
    name: p?.name ?? "",
    category: p?.category ?? "",
    shopId: p?.shopId ?? "",
    description: p?.description ?? "",
    size: p?.size ?? "",
    careLevel: p?.careLevel ?? "",
    temperament: p?.temperament ?? "",
    colors: p?.colors?.join(",") ?? "",
    tags: p?.tags?.join(", ") ?? "",
    origin: p?.origin ?? "",
    thumbnailUrl: p?.thumbnailUrl ?? "",
    stock: p ? String(p.stock) : "1",
    status: p?.status ?? "published",
  };
}

export function ProductForm({ product }: { product?: Product }) {
  const [state, action, saving] = useActionState(saveProduct, undefined);
  const [f, setF] = useState<Fields>(() => initial(product));
  const [scanning, setScanning] = useState(false);
  const [scanNotes, setScanNotes] = useState<string[]>([]);
  const [scanError, setScanError] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(!!product);
  const lastScanned = useRef(product?.videoUrl ?? "");

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((prev) => ({ ...prev, [k]: e.target.value }));

  /** Gọi công cụ quét và điền vào các ô đang trống */
  async function scan(url: string, force = false) {
    url = url.trim();
    if (!url || (!force && url === lastScanned.current)) return;
    lastScanned.current = url;
    setScanning(true);
    setScanError(null);
    setScanNotes([]);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const draft: ProductDraft = data.draft ?? {};
      setF((prev) => {
        const next = { ...prev, videoUrl: data.videoUrl || prev.videoUrl };
        for (const [k, v] of Object.entries(draft)) {
          if (v && (force || !prev[k as keyof Fields])) next[k as keyof Fields] = String(v);
        }
        return next;
      });
      setScanNotes(data.notes ?? []);
      setShowDetails(true);
    } catch (err) {
      setScanError((err as Error).message);
    } finally {
      setScanning(false);
    }
  }

  const video = parseVideoUrl(f.videoUrl);
  const preview = f.imageUrl || f.thumbnailUrl || video?.thumbnailUrl;

  return (
    <form action={action} className="grid gap-6 md:grid-cols-[1fr_260px]">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <input type="hidden" name="thumbnailUrl" value={f.thumbnailUrl} />
      <input type="hidden" name="colors" value={f.colors} />

      <div className="space-y-5">
        {/* ===== 2 Ô CHÍNH ===== */}
        <div className="card space-y-4 p-5">
          <div>
            <label className="label">Link video TikTok / YouTube</label>
            <div className="flex gap-2">
              <input
                name="videoUrl"
                value={f.videoUrl}
                onChange={set("videoUrl")}
                onBlur={(e) => scan(e.target.value)}
                onPaste={(e) => {
                  const text = e.clipboardData.getData("text");
                  setTimeout(() => scan(text), 0);
                }}
                placeholder="https://www.tiktok.com/@shop/video/…"
                className="input"
                autoFocus={!product}
              />
              <button
                type="button"
                onClick={() => scan(f.videoUrl, true)}
                disabled={!f.videoUrl || scanning}
                className="btn-outline shrink-0"
              >
                {scanning ? "Đang quét…" : "🔍 Quét"}
              </button>
            </div>
            {scanError && <p className="mt-1 text-sm text-red-600">{scanError}</p>}
            {scanNotes.map((n) => (
              <p key={n} className="mt-1 text-sm text-amber-700">⚠ {n}</p>
            ))}
          </div>

          <div>
            <label className="label">Giá bán (đồng)</label>
            <input
              name="price"
              value={f.price}
              onChange={set("price")}
              inputMode="numeric"
              required
              placeholder="120000"
              className="input text-lg font-semibold"
            />
            {Number(f.price) > 0 && (
              <p className="mt-1 text-sm text-slate-500">
                = {new Intl.NumberFormat("vi-VN").format(Number(f.price))}₫
              </p>
            )}
          </div>
        </div>

        {/* ===== THÔNG TIN CHI TIẾT (công cụ quét sẽ tự điền) ===== */}
        <div className="card p-5">
          <button
            type="button"
            onClick={() => setShowDetails((s) => !s)}
            className="flex w-full items-center justify-between text-left font-semibold"
          >
            Thông tin chi tiết
            <span className="text-sm font-normal text-slate-500">
              {showDetails ? "Thu gọn ▲" : "Tự điền khi quét · bấm để sửa ▼"}
            </span>
          </button>

          <div className={showDetails ? "mt-4 space-y-4" : "hidden"}>
            <div>
              <label className="label">Tên sản phẩm</label>
              <input name="name" value={f.name} onChange={set("name")} className="input" placeholder="Betta Halfmoon đỏ" />
            </div>

            <div>
              <label className="label">Danh mục *</label>
              <select name="category" value={f.category} onChange={set("category")} required className="input">
                <option value="">— Chọn danh mục —</option>
                {GROUPS.map((g) => (
                  <optgroup key={g.slug} label={g.name}>
                    {CATEGORIES.filter((c) => c.group === g.slug).map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Mô tả</label>
              <textarea name="description" value={f.description} onChange={set("description")} rows={4} className="input" />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Kích thước</label>
                <input name="size" value={f.size} onChange={set("size")} className="input" placeholder="4–5 cm" />
              </div>
              <div>
                <label className="label">Độ khó nuôi</label>
                <select name="careLevel" value={f.careLevel} onChange={set("careLevel")} className="input">
                  <option value="">—</option>
                  {Object.entries(CARE_LEVEL_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Tính cách</label>
                <select name="temperament" value={f.temperament} onChange={set("temperament")} className="input">
                  <option value="">—</option>
                  {Object.entries(TEMPERAMENT_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Xuất xứ</label>
                <input name="origin" value={f.origin} onChange={set("origin")} list="origin-list" className="input" placeholder="Thái, Indo, Nội địa…" />
                <datalist id="origin-list">
                  {ORIGIN_SUGGESTIONS.map((o) => (
                    <option key={o} value={o} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="label">Tag (cách nhau bằng dấu phẩy)</label>
                <input name="tags" value={f.tags} onChange={set("tags")} className="input" placeholder="halfmoon, dễ nuôi cho người mới" />
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {TAG_SUGGESTIONS.filter((t) => !f.tags.split(",").map((x) => x.trim()).includes(t)).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className="rounded-full border border-slate-300 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-100"
                      onClick={() => setF((prev) => ({ ...prev, tags: prev.tags.trim() ? `${prev.tags.trim().replace(/,$/, "")}, ${t}` : t }))}
                    >
                      + {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="label">Màu sắc</label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => {
                  const on = f.colors.split(",").includes(c.slug);
                  return (
                    <button
                      key={c.slug}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setF((prev) => {
                          const cur = prev.colors.split(",").filter(Boolean);
                          return { ...prev, colors: (on ? cur.filter((x) => x !== c.slug) : [...cur, c.slug]).join(",") };
                        })
                      }
                      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm ${on ? "border-brand-600 bg-brand-50 font-medium" : "border-slate-300 bg-white"}`}
                    >
                      <span className="h-4 w-4 rounded-full ring-1 ring-slate-300" style={{ background: c.swatch }} />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="label">Link ảnh (cho phụ kiện không có video)</label>
              <input name="imageUrl" value={f.imageUrl} onChange={set("imageUrl")} className="input" placeholder="https://…" />
            </div>
          </div>
          {/* giữ giá trị khi khung bị thu gọn */}
          {!showDetails && (
            <>
              {(["name", "category", "description", "size", "careLevel", "temperament", "imageUrl", "tags", "origin"] as const).map((k) => (
                <input key={k} type="hidden" name={k} value={f[k]} />
              ))}
            </>
          )}
        </div>
      </div>

      {/* ===== CỘT PHẢI ===== */}
      <aside className="space-y-4">
        <div className="card overflow-hidden">
          <div className="aspect-square bg-brand-50">
            {preview ? (
              <img src={preview} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">Chưa có ảnh</div>
            )}
          </div>
          {video && (
            <p className="px-3 py-2 text-xs text-slate-500">
              {video.platform === "tiktok" ? "TikTok" : "YouTube"} · ID {video.id}
            </p>
          )}
        </div>

        <div className="card space-y-3 p-4">
          <div>
            <label className="label">Shop bán</label>
            <select name="shopId" value={f.shopId} onChange={set("shopId")} className="input">
              <option value="">— Chưa chọn shop —</option>
              {SHOPS.map((x) => (
                <option key={x.id} value={x.id}>{x.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Số lượng trong kho</label>
            <input name="stock" type="number" min={0} value={f.stock} onChange={set("stock")} className="input" />
          </div>
          <div>
            <label className="label">Trạng thái</label>
            <select name="status" value={f.status} onChange={set("status")} className="input">
              <option value="published">Đăng bán ngay</option>
              <option value="draft">Lưu nháp</option>
            </select>
          </div>
          {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
          <button disabled={saving || scanning} className="btn-primary w-full">
            {saving ? "Đang lưu…" : product ? "Lưu thay đổi" : "Đăng sản phẩm"}
          </button>
          <Link href="/admin" className="btn-outline w-full">Huỷ</Link>
        </div>
      </aside>
    </form>
  );
}
