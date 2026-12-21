import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { scanVideo } from "@/lib/scanner";

/** POST { url } → { videoUrl, draft, notes } — dùng bởi form người bán */
export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const { url } = (await req.json().catch(() => ({}))) as { url?: string };
  if (!url) return NextResponse.json({ error: "Thiếu link" }, { status: 400 });
  try {
    return NextResponse.json(await scanVideo(url));
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
