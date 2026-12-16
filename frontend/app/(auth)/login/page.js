import Link from "next/link";
import { login } from "@/lib/actions";
import ErrorNotice from "@/components/ErrorNotice";

export default async function LoginPage({ searchParams }) {
  const { error } = await searchParams;
  return (
    <div className="card">
      <h1>ورود</h1>
      <ErrorNotice error={error} />
      <form action={login} className="form">
        <label>ایمیل<input name="email" type="email" required dir="ltr" /></label>
        <label>رمز عبور<input name="password" type="password" required dir="ltr" /></label>
        <button className="btn">ورود</button>
      </form>
      <p>حساب ندارید؟ <Link href="/register">ثبت‌نام</Link></p>
      <p className="muted">کاربر نمونه: ali@example.com / password123</p>
    </div>
  );
}
