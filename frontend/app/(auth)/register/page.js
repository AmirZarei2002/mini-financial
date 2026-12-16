import Link from "next/link";
import { register } from "@/lib/actions";
import ErrorNotice from "@/components/ErrorNotice";

export default async function RegisterPage({ searchParams }) {
  const { error } = await searchParams;
  return (
    <div className="card">
      <h1>ثبت‌نام</h1>
      <ErrorNotice error={error} />
      <form action={register} className="form">
        <label>نام و نام خانوادگی<input name="full_name" required /></label>
        <label>ایمیل<input name="email" type="email" required dir="ltr" /></label>
        <label>رمز عبور<input name="password" type="password" required dir="ltr" /></label>
        <button className="btn">ثبت‌نام</button>
      </form>
      <p>حساب دارید؟ <Link href="/login">ورود</Link></p>
    </div>
  );
}
