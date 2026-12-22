import "server-only";
import { cookies } from "next/headers";
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { secret } from "./auth";
import { getUser } from "./db";

/** Đăng nhập của khách mua hàng – tách riêng với phiên người bán trong auth.ts */
const COOKIE = "user_session";
const MAX_AGE = 60 * 60 * 24 * 30;
const scryptAsync = promisify(scrypt) as (pw: string, salt: string, len: number) => Promise<Buffer>;

export async function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await scryptAsync(pw, salt, 64)).toString("hex")}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  return safeEqual((await scryptAsync(pw, salt, 64)).toString("hex"), hash);
}

/** "+84 901 234 567" → "0901234567"; trả về null nếu không hợp lệ */
export function normalizePhone(input: string) {
  const p = input.replace(/[\s.-]/g, "").replace(/^\+?84(?=\d{9}$)/, "0");
  return /^0\d{9}$/.test(p) ? p : null;
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update("user:" + payload).digest("hex");
}

export async function setUserSession(id: string) {
  const payload = `${id}.${Math.floor(Date.now() / 1000) + MAX_AGE}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearUserSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser() {
  const [id, exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!id || !exp || !sig || !safeEqual(sig, sign(`${id}.${exp}`))) return null;
  if (Number(exp) < Date.now() / 1000) return null;
  return getUser(id);
}
