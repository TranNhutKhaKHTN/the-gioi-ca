import { notFound } from "next/navigation";
import { getProduct } from "@/lib/db";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p) notFound();
  return (
    <>
      <h1 className="mb-4 text-xl font-bold">Sửa sản phẩm</h1>
      <ProductForm product={p} />
    </>
  );
}
