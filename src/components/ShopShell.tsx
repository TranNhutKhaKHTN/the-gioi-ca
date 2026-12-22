import { Header } from "./Header";
import { Footer } from "./Footer";
import { MiniCart } from "./MiniCart";
import { QuickView } from "./QuickView";
import { SearchPalette } from "./SearchPalette";
import { ZaloFab } from "./ZaloFab";
import { currentUser } from "@/lib/user-auth";

/** Khung chung của trang khách: header sàn, nội dung, footer và các lớp phủ (giỏ, xem nhanh, tìm kiếm). */
export async function ShopShell({ children, bare }: { children: React.ReactNode; bare?: boolean }) {
  const user = await currentUser();
  return (
    <div className="shop">
      <Header userName={user?.name} />
      {bare ? <main>{children}</main> : <main className="shop-wrap py-4 sm:py-6">{children}</main>}
      <Footer />
      <MiniCart />
      <QuickView />
      <SearchPalette />
      <ZaloFab />
    </div>
  );
}
