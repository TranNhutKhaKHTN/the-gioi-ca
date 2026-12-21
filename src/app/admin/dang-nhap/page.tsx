"use client";

import { useActionState } from "react";
import { login } from "../actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form action={action} className="card w-full max-w-sm space-y-4 p-6">
        <h1 className="text-xl font-bold">🐠 Trang người bán</h1>
        <div>
          <label className="label">Mật khẩu</label>
          <input type="password" name="password" required autoFocus className="input" />
        </div>
        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        <button disabled={pending} className="btn-primary w-full">
          {pending ? "Đang vào…" : "Đăng nhập"}
        </button>
      </form>
    </div>
  );
}
