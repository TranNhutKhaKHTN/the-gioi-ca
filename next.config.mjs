/** @type {import('next').NextConfig} */
const nextConfig = {
  // Đưa file sản phẩm tĩnh vào bản deploy (Vercel)
  outputFileTracingIncludes: { "/**": ["./data/products.json"] },
  images: {
    // Thumbnail lấy từ YouTube/TikTok – dùng thẻ <img> thường nên không cần cấu hình domain.
    unoptimized: true,
  },
};

export default nextConfig;
