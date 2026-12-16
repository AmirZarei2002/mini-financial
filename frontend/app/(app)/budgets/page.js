import { api } from "@/lib/api";
import { faDate, money, monthRange, currentMonth, num } from "@/lib/format";
import ApiForm from "@/components/ApiForm";
import DeleteButton from "@/components/DeleteButton";
import ErrorNotice from "@/components/ErrorNotice";
import Empty from "@/components/Empty";

export default async function BudgetsPage({ searchParams }) {
  const { error } = await searchParams;
  const [budgets, categories] = await Promise.all([api("/budgets"), api("/categories?type=expense")]);
  const { from, to } = monthRange(currentMonth());
  return (
    <>
      <h1>بودجه</h1>
      <ErrorNotice error={error} />
      <section className="card">
        <h2>بودجه جدید</h2>
        <ApiForm path="/budgets" back="/budgets" className="form row">
          <label>دسته<select name="category_id:int">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>سقف (تومان)<input name="amount:int" required inputMode="numeric" /></label>
          <label>از<input name="period_start:date" required defaultValue={faDate(from)} /></label>
          <label>تا<input name="period_end:date" required defaultValue={faDate(to)} /></label>
          <button className="btn">ساخت</button>
        </ApiForm>
      </section>
      <section className="card">
        {budgets.length === 0 ? <Empty>هنوز بودجه‌ای تعیین نکرده‌اید.</Empty> : (
          <ul className="bars">
            {budgets.map((b) => (
              <li key={b.id}>
                <div className="bar-label">
                  <span>{b.category_name} <span className="muted">({faDate(b.period_start)} تا {faDate(b.period_end)})</span></span>
                  <span>{money(b.spent)} از {money(b.amount)} · ٪{num(b.usage_percent)} <DeleteButton path={`/budgets/${b.id}`} back="/budgets" /></span>
                </div>
                <div className={`bar ${b.is_over_budget ? "over" : ""}`}><div style={{ width: `${Math.min(b.usage_percent, 100)}%` }} /></div>
                {b.alert && <p className="neg">{b.alert}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
