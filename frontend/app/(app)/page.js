import Link from "next/link";
import { api } from "@/lib/api";
import { money, monthRange, validMonth, faDate, TYPE_LABEL } from "@/lib/format";
import MonthPicker from "@/components/MonthPicker";
import Empty from "@/components/Empty";

export default async function Dashboard({ searchParams }) {
  const month = validMonth((await searchParams).month);
  const { from, to } = monthRange(month);
  const [dash, report, recent] = await Promise.all([
    api("/dashboard"),
    api(`/reports?from=${from}&to=${to}`),
    api(`/transactions?from=${from}&to=${to}`),
  ]);
  
  return (
    <>
      <div className="head">
        <h1>داشبورد</h1>
        <MonthPicker month={month} base="/" />
      </div>

      {dash.budget_alerts.map((a) => <div key={a} className="notice warn">{a}</div>)}

      <section className="stats">
        <div className="stat"><span>موجودی کل</span><b>{money(dash.total_balance)}</b></div>
        <div className="stat income"><span>درآمد این ماه</span><b>{money(report.total_income)}</b></div>
        <div className="stat expense"><span>هزینه این ماه</span><b>{money(report.total_expense)}</b></div>
        <div className="stat"><span>مانده این ماه</span><b>{money(report.balance)}</b></div>
      </section>

      <div className="grid2">
        <section className="card">
          <h2>هزینه به تفکیک دسته</h2>
          {report.expense_by_category.length === 0 ? <Empty>در این ماه هزینه‌ای ثبت نشده.</Empty> : (
            <ul className="bars">
              {report.expense_by_category.map((c) => (
                <li key={c.category_id ?? "none"}>
                  <div className="bar-label"><span>{c.category_name ?? "بدون دسته"}</span><span>{money(c.total)}</span></div>
                  <div className="bar"><div style={{ width: `${c.percent}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2>حساب‌ها</h2>
          <table>
            <tbody>
              {dash.accounts.map((a) => (
                <tr key={a.id}><td>{a.name}</td><td className={a.current_balance < 0 ? "neg" : ""}>{money(a.current_balance)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="card">
        <div className="head"><h2>تراکنش‌های این ماه</h2><Link className="btn small" href="/transactions">ثبت تراکنش</Link></div>
        {recent.length === 0 ? <Empty>تراکنشی در این ماه نیست.</Empty> : (
          <table>
            <tbody>
              {recent.slice(0, 8).map((t) => (
                <tr key={t.id}>
                  <td>{faDate(t.date)}</td>
                  <td>{t.description || t.category_name}</td>
                  <td className={t.type}>{TYPE_LABEL[t.type]} {money(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {dash.savings_goals.length > 0 && (
        <section className="card">
          <h2>اهداف پس‌انداز</h2>
          <ul className="bars">
            {dash.savings_goals.map((g) => (
              <li key={g.id}>
                <div className="bar-label"><span>{g.name}</span><span>{money(g.saved_amount)} از {money(g.target_amount)}</span></div>
                <div className="bar good"><div style={{ width: `${Math.min(g.progress_percent, 100)}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
