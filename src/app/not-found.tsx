import Link from "next/link";
import { ShopShell } from "@/components/ShopShell";

export default function NotFound() {
  return (
    <ShopShell>
      <div className="py-24 text-center">
        <p className="text-6xl" aria-hidden>🫧</p>
        <h1 className="mt-4 text-3xl font-bold">Không tìm thấy trang</h1>
        <p className="mt-2 text-mist">Có thể sản phẩm đã hết hoặc đường dẫn không đúng.</p>
        <Link href="/" className="sbtn-glow mt-6">Về trang chủ</Link>
      </div>
    </ShopShell>
  );
}
