import { ShopShell } from "@/components/ShopShell";
import { CartView } from "@/components/CartView";

export const metadata = { title: "Đặt hàng" };

export default function CartPage() {
  return (
    <ShopShell>
      <h1 className="mb-6 text-3xl font-bold sm:text-4xl">Giỏ hàng & đặt hàng</h1>
      <CartView />
    </ShopShell>
  );
}
