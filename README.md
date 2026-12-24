# Shop cá cảnh – MVP (Next.js)

Web bán cá cảnh, cây thủy sinh, phụ kiện, đồ trang trí.
Người bán chỉ cần **dán link TikTok/YouTube + nhập giá**; phần còn lại sẽ do công cụ quét tự điền (hiện mới có bản quét cơ bản).

## Chạy thử

Cần Node.js 20 trở lên.

```bash
npm install
cp .env.example .env.local   # sửa tên shop, số Zalo, mật khẩu admin
npm run dev
```

- Trang shop: http://localhost:3000
- Trang người bán: http://localhost:3000/admin (mật khẩu = `ADMIN_PASSWORD`, mặc định `admin` nếu chưa cấu hình)

Sản phẩm nằm trong `data/products.json`, có sẵn các sản phẩm mẫu (có chữ "mẫu" trong tên), xoá trong trang admin là xong.

## Có gì trong bản này

**Phía khách**
- Trang chủ, trang nhóm (Cá cảnh / Cây thủy sinh / Phụ kiện / Trang trí / Thức ăn & thuốc) có lọc theo loại
- Trang sản phẩm nhúng thẳng video TikTok/YouTube, thông số (kích thước, độ khó, tính cách), sản phẩm cùng loại
- Tìm kiếm (gõ không dấu vẫn ra)
- Giỏ hàng → đặt hàng COD. Giá và tồn kho luôn kiểm tra lại ở server, tồn kho tự trừ khi có đơn
- Nút Zalo

**Phía người bán (/admin)**
- Đăng sản phẩm: dán link video → tự quét, nhập giá → đăng. Phần "Thông tin chi tiết" để sửa thủ công
- Sửa / ẩn / xoá sản phẩm, lưu nháp
- Quản lý đơn hàng: Mới → Đang giao → Hoàn thành / Huỷ, bấm gọi hoặc Zalo khách

## Gắn công cụ quét sau này

Toàn bộ nằm trong `src/lib/scanner/`:

- `index.ts`: định nghĩa interface `VideoScanner` và dòng `ACTIVE_SCANNER`
- `oembed.ts`: bản hiện tại, lấy caption + thumbnail qua oEmbed công khai của YouTube/TikTok, mở được cả link rút gọn `vt.tiktok.com`

Để thêm AI: tạo `ai.ts` export một `VideoScanner` có hàm `scan(url)` trả về:

```ts
{
  videoUrl,
  draft: { name, category, description, size, careLevel, temperament, thumbnailUrl },
  notes: []
}
```

`category` phải là một `slug` trong `src/lib/categories.ts`. Sau đó đổi `ACTIVE_SCANNER = aiScanner`. Form người bán và các trang khác không cần sửa gì. Trường nào scanner trả về thì form tự điền vào ô đang trống. Bấm nút "Quét" để ghi đè.

## Cấu trúc

```
src/
  app/                  trang khách (/, /nhom, /san-pham, /gio-hang, /tim-kiem)
  app/admin/            trang người bán + server actions
  app/api/orders        tạo đơn
  app/api/scan          gọi công cụ quét (chỉ admin)
  components/           giao diện
  lib/categories.ts     danh mục (sửa tự do)
  lib/db.ts             lưu trữ (file JSON)
  lib/scanner/          công cụ quét video
  lib/video.ts          nhận diện link TikTok/YouTube
```

## Thêm shop

Sửa `data/shops.json` (link shop là `/shop/<id>`), rồi vào `/admin` chọn "Shop bán" cho từng sản phẩm.

## Trước khi chạy thật

- **Lưu trữ:** sản phẩm nằm trong `data/products.json` (commit cùng code). Đơn hàng và tài khoản khách nằm trong `data/db.json` (không commit). Trên Vercel web chỉ đọc: xem sản phẩm được, còn đặt hàng, đăng ký và sửa sản phẩm thì không. Muốn đổi sản phẩm thì sửa ở `/admin` trên máy rồi commit `data/products.json`.
- Đổi `ADMIN_PASSWORD` và `AUTH_SECRET` trong `.env.local`.
- Sau đó có thể thêm: thông báo đơn mới qua Zalo/Telegram, phí ship theo khu vực, upload ảnh cho phụ kiện.
