"use server";

import { redirect } from "next/navigation";
import { createUser, getUserByPhone, ReadOnlyError } from "@/lib/db";
import { clearUserSession, hashPassword, normalizePhone, setUserSession, verifyPassword } from "@/lib/user-auth";

/** name/phone trả lại để form không bị xoá trắng khi có lỗi */
export type AccountState = { error: string; name?: string; phone?: string } | undefined;

export async function registerUser(_: AccountState, formData: FormData): Promise<AccountState> {
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const rawPhone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fail = (error: string) => ({ error, name, phone: rawPhone });

  const phone = normalizePhone(rawPhone);
  if (!name) return fail("Vui lòng nhập họ tên");
  if (!phone) return fail("Số điện thoại không hợp lệ (10 chữ số)");
  if (password.length < 8 || password.length > 128) return fail("Mật khẩu cần từ 8 đến 128 ký tự");
  if (password !== String(formData.get("confirm") ?? "")) return fail("Mật khẩu nhập lại không khớp");

  let user;
  try {
    user = await createUser({ name, phone, passwordHash: await hashPassword(password) });
  } catch (err) {
    if (!(err instanceof ReadOnlyError)) throw err;
    return fail("Web chưa mở đăng ký tài khoản, vui lòng quay lại sau");
  }
  if (!user) return fail("Số điện thoại này đã có tài khoản");
  await setUserSession(user.id);
  redirect("/");
}

export async function loginUser(_: AccountState, formData: FormData): Promise<AccountState> {
  const rawPhone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "").slice(0, 128);
  const phone = normalizePhone(rawPhone);
  const user = phone ? await getUserByPhone(phone) : null;
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Sai số điện thoại hoặc mật khẩu", phone: rawPhone };
  }
  await setUserSession(user.id);
  redirect("/");
}

export async function logoutUser() {
  await clearUserSession();
  redirect("/");
}
