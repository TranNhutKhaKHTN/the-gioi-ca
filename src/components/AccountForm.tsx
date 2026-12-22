"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginUser, registerUser } from "@/app/(tai-khoan)/actions";

export function AccountForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [state, action, pending] = useActionState(isRegister ? registerUser : loginUser, undefined);

  return (
    <form action={action} className="scard mx-auto my-6 max-w-md space-y-4 p-6 sm:my-10 sm:p-8">
      <h1 className="text-2xl font-bold">{isRegister ? "Đăng ký" : "Đăng nhập"}</h1>
      {isRegister && (
        <div>
          <label htmlFor="a-name" className="slabel">Họ tên</label>
          <input id="a-name" name="name" required maxLength={80} autoComplete="name" defaultValue={state?.name} className="sinput" />
        </div>
      )}
      <div>
        <label htmlFor="a-phone" className="slabel">Số điện thoại</label>
        <input id="a-phone" name="phone" type="tel" required autoComplete="tel" defaultValue={state?.phone} className="sinput" />
      </div>
      <div>
        <label htmlFor="a-password" className="slabel">Mật khẩu</label>
        <input
          id="a-password"
          name="password"
          type="password"
          required
          minLength={isRegister ? 8 : undefined}
          maxLength={128}
          autoComplete={isRegister ? "new-password" : "current-password"}
          placeholder={isRegister ? "Ít nhất 8 ký tự" : undefined}
          className="sinput"
        />
      </div>
      {isRegister && (
        <div>
          <label htmlFor="a-confirm" className="slabel">Nhập lại mật khẩu</label>
          <input id="a-confirm" name="confirm" type="password" required maxLength={128} autoComplete="new-password" className="sinput" />
        </div>
      )}
      {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="sbtn-glow w-full !py-3">
        {pending ? "Đang xử lý…" : isRegister ? "Tạo tài khoản" : "Đăng nhập"}
      </button>
      <p className="text-center text-sm text-mist">
        {isRegister ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
        <Link href={isRegister ? "/dang-nhap" : "/dang-ky"} className="font-semibold text-glow hover:underline">
          {isRegister ? "Đăng nhập" : "Đăng ký"}
        </Link>
      </p>
    </form>
  );
}
