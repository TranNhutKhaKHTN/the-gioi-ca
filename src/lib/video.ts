/** Nhận diện link TikTok / YouTube và tạo link nhúng (embed). */

export type VideoPlatform = "youtube" | "tiktok";

export interface ParsedVideo {
  platform: VideoPlatform;
  id: string;
  embedUrl: string;
  thumbnailUrl?: string;
}

export function parseVideoUrl(raw: string | undefined | null): ParsedVideo | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\.|^m\./, "");

  // YouTube: watch?v=, youtu.be/, /shorts/, /embed/
  if (host === "youtube.com" || host === "youtu.be" || host === "music.youtube.com") {
    let id: string | null = null;
    if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0];
    else if (url.searchParams.get("v")) id = url.searchParams.get("v");
    else {
      const m = url.pathname.match(/\/(shorts|embed|live)\/([\w-]{6,})/);
      if (m) id = m[2];
    }
    if (!id) return null;
    return {
      platform: "youtube",
      id,
      embedUrl: `https://www.youtube.com/embed/${id}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  // TikTok: tiktok.com/@user/video/123...
  if (host.endsWith("tiktok.com")) {
    const m = url.pathname.match(/\/video\/(\d+)/);
    if (!m) return null; // link rút gọn vt.tiktok.com cần resolve phía server
    return {
      platform: "tiktok",
      id: m[1],
      embedUrl: `https://www.tiktok.com/embed/v2/${m[1]}`,
    };
  }

  return null;
}

export function isShortTikTok(raw: string) {
  try {
    const h = new URL(raw.trim()).hostname;
    return h === "vt.tiktok.com" || h === "vm.tiktok.com";
  } catch {
    return false;
  }
}

/** Video dọc (TikTok / YouTube Shorts) → khung 9:16 */
export function isTallVideo(raw: string | undefined | null) {
  const v = parseVideoUrl(raw);
  return !!v && (v.platform === "tiktok" || !!raw?.includes("/shorts/"));
}

/** Link nhúng khi người dùng bấm phát (YouTube tự chạy, có tiếng). */
export function playEmbedUrl(v: ParsedVideo) {
  return v.platform === "youtube"
    ? `${v.embedUrl}?autoplay=1&playsinline=1&rel=0&modestbranding=1`
    : v.embedUrl;
}

/** Link nhúng cho bản xem trước khi rê chuột: tự chạy, tắt tiếng, lặp lại. */
export function previewEmbedUrl(v: ParsedVideo) {
  return v.platform === "youtube"
    ? `${v.embedUrl}?autoplay=1&mute=1&controls=0&loop=1&playlist=${v.id}&playsinline=1&rel=0&modestbranding=1`
    : v.embedUrl;
}
