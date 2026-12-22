import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "crypto";

const COOKIE = "admin_session";

export function secret() {
  return process.env.AUTH_SECRET || "dev-secret-doi-trong-env";
}
function password() {
  return process.env.ADMIN_PASSWORD || "admin";
}

function token() {
  return createHmac("sha256", secret()).update("admin:" + password()).digest("hex");
}

export function checkPassword(input: string) {
  const a = Buffer.from(input);
  const b = Buffer.from(password());
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function setSession() {
  const jar = await cookies();
  jar.set(COOKIE, token(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function isAdmin() {
  const jar = await cookies();
  return jar.get(COOKIE)?.value === token();
}

/** Dùng ở đầu mọi trang / action của người bán */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/dang-nhap");
}
