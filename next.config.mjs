/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Thumbnail lấy từ YouTube/TikTok – dùng thẻ <img> thường nên không cần cấu hình domain.
    unoptimized: true,
  },
};

export default nextConfig;
