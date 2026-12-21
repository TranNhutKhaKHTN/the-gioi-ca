import "server-only";
import type { ProductDraft } from "../types";
import { oembedScanner } from "./oembed";

/**
 * ===== CHỖ CẮM CÔNG CỤ QUÉT =====
 *
 * Mọi công cụ quét chỉ cần làm đúng 1 việc: nhận link video,
 * trả về ProductDraft (tên, danh mục, mô tả, kích thước…).
 * Form người bán sẽ tự điền các trường được trả về.
 *
 * Hiện tại: oembedScanner – chỉ lấy tiêu đề/caption + ảnh thumbnail.
 * Sau này: viết aiScanner (gửi caption + ảnh cho AI để nhận diện loài,
 * viết mô tả, chọn danh mục trong CATEGORIES) rồi đổi dòng ACTIVE_SCANNER.
 */

export interface ScanResult {
  /** link đã chuẩn hoá (vd link rút gọn TikTok đã được mở ra) */
  videoUrl: string;
  draft: ProductDraft;
  /** ghi chú cho người bán, vd "Không đọc được caption" */
  notes?: string[];
}

export interface VideoScanner {
  name: string;
  scan(videoUrl: string): Promise<ScanResult>;
}

const ACTIVE_SCANNER: VideoScanner = oembedScanner;

export function scanVideo(videoUrl: string) {
  return ACTIVE_SCANNER.scan(videoUrl);
}
