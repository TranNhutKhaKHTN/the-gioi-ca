import "server-only";
import { isShortTikTok, parseVideoUrl } from "../video";
import type { ScanResult, VideoScanner } from "./index";

/**
 * Công cụ quét cơ bản: dùng oEmbed công khai của YouTube/TikTok
 * để lấy tiêu đề (caption) và ảnh đại diện. Chưa có AI.
 */
export const oembedScanner: VideoScanner = {
  name: "oembed",
  async scan(input: string): Promise<ScanResult> {
    const notes: string[] = [];
    let videoUrl = input.trim();

    // Mở link rút gọn vt.tiktok.com → link đầy đủ
    if (isShortTikTok(videoUrl)) {
      try {
        const res = await fetch(videoUrl, { redirect: "follow" });
        videoUrl = res.url.split("?")[0];
      } catch {
        notes.push("Không mở được link TikTok rút gọn, hãy dán link đầy đủ.");
      }
    }

    const parsed = parseVideoUrl(videoUrl);
    if (!parsed) {
      throw new Error("Link không phải video TikTok hoặc YouTube hợp lệ.");
    }

    const endpoint =
      parsed.platform === "youtube"
        ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(videoUrl)}`
        : `https://www.tiktok.com/oembed?url=${encodeURIComponent(videoUrl)}`;

    let title: string | undefined;
    let thumbnailUrl = parsed.thumbnailUrl;
    try {
      const res = await fetch(endpoint, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { title?: string; thumbnail_url?: string };
        title = data.title;
        thumbnailUrl = data.thumbnail_url || thumbnailUrl;
      } else {
        notes.push("Không lấy được thông tin video (video riêng tư hoặc đã xoá?).");
      }
    } catch {
      notes.push("Không kết nối được tới " + parsed.platform + ".");
    }

    const cleanTitle = title ? cleanCaption(title) : undefined;
    if (title && !cleanTitle) notes.push("Caption chỉ có hashtag – hãy tự nhập tên cá.");

    return {
      videoUrl,
      draft: {
        name: cleanTitle,
        thumbnailUrl,
      },
      notes,
    };
  },
};

/** Bỏ hashtag, @mention, emoji thừa khỏi caption */
function cleanCaption(s: string) {
  return s
    .replace(/#[^\s#]+/g, "")
    .replace(/@[^\s@]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}
