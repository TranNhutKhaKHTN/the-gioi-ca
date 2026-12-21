import Link from "next/link";
import { listProducts } from "@/lib/db";
import { getCategory } from "@/lib/categories";
import { formatVND } from "@/lib/format";
import { ProductThumb } from "@/components/ProductThumb";
import { removeProduct, toggleProductStatus } from "../actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export default async function AdminProducts() {
  const products = await listProducts({ includeDrafts: true });
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Sản phẩm ({products.length})</h1>
        <Link href="/admin/san-pham/moi" className="btn-primary">
          + Đăng sản phẩm
        </Link>
      </div>

      <div className="card divide-y divide-slate-100">
        {products.map((p) => (
          <div key={p.id} className="flex items-center gap-3 p-3">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg">
              <ProductThumb p={p} className="h-full w-full object-cover text-2xl" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 font-medium">
                {p.name}
                {p.status === "draft" && (
                  <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">Nháp</span>
                )}
              </p>
              <p className="text-sm text-slate-500">
                {getCategory(p.category)?.name} · {formatVND(p.price)} · Kho: {p.stock}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1 text-sm">
              <form action={toggleProductStatus}>
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="next" value={p.status === "draft" ? "published" : "draft"} />
                <button className="rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100">
                  {p.status === "draft" ? "Đăng" : "Ẩn"}
                </button>
              </form>
              <Link href={`/admin/san-pham/${p.id}`} className="rounded-md px-2 py-1 text-brand-700 hover:bg-brand-50">
                Sửa
              </Link>
              <form action={removeProduct}>
                <input type="hidden" name="id" value={p.id} />
                <ConfirmButton message={`Xoá “${p.name}”?`} className="rounded-md px-2 py-1 text-red-600 hover:bg-red-50">
                  Xoá
                </ConfirmButton>
              </form>
            </div>
          </div>
        ))}
        {!products.length && <p className="p-8 text-center text-slate-500">Chưa có sản phẩm nào.</p>}
      </div>
    </>
  );
}
