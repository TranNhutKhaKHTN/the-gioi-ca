import { redirect } from "next/navigation";
import { ShopShell } from "@/components/ShopShell";
import { AccountForm } from "@/components/AccountForm";
import { currentUser } from "@/lib/user-auth";

export const metadata = { title: "Đăng ký" };

export default async function RegisterPage() {
  if (await currentUser()) redirect("/");
  return (
    <ShopShell>
      <AccountForm mode="register" />
    </ShopShell>
  );
}
