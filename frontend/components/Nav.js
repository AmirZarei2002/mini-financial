import Link from "next/link";
import { logout } from "@/lib/actions";

const LINKS = [
  ["/", "داشبورد"],
  ["/transactions", "تراکنش‌ها"],
  ["/accounts", "حساب‌ها"],
  ["/categories", "دسته‌ها"],
  ["/transfers", "انتقال"],
  ["/budgets", "بودجه"],
  ["/goals", "اهداف"],
  ["/recurring", "تکراری"],
];

export default function Nav({ user }) {
  return (
    <header className="nav">
      <strong className="brand">مدیریت مالی</strong>
      <nav>{LINKS.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
      <form action={logout} className="user">
        <span>{user.full_name}</span>
        <button className="btn ghost small">خروج</button>
      </form>
    </header>
  );
}
