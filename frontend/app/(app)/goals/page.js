import { api } from "@/lib/api";
import { faDate, money, num } from "@/lib/format";
import ApiForm from "@/components/ApiForm";
import DeleteButton from "@/components/DeleteButton";
import ErrorNotice from "@/components/ErrorNotice";
import Empty from "@/components/Empty";

export default async function GoalsPage({ searchParams }) {
  const { error } = await searchParams;
  const goals = await api("/goals");
  return (
    <>
      <h1>اهداف پس‌انداز</h1>
      <ErrorNotice error={error} />
      <section className="card">
        <h2>هدف جدید</h2>
        <ApiForm path="/goals" back="/goals" className="form row">
          <label>نام<input name="name" required /></label>
          <label>مبلغ هدف (تومان)<input name="target_amount:int" required inputMode="numeric" /></label>
          <label>مهلت (اختیاری)<input name="deadline:date" placeholder="۱۴۰۶/۰۱/۰۱" /></label>
          <button className="btn">ساخت</button>
        </ApiForm>
      </section>
      <section className="card">
        {goals.length === 0 ? <Empty>هنوز هدفی تعریف نکرده‌اید.</Empty> : (
          <ul className="bars">
            {goals.map((g) => (
              <li key={g.id}>
                <div className="bar-label">
                  <span>{g.name} {g.is_achieved && <b className="income">✓ رسیدید</b>} {g.deadline && <span className="muted">تا {faDate(g.deadline)}</span>}</span>
                  <span>{money(g.saved_amount)} از {money(g.target_amount)} · ٪{num(g.progress_percent)}</span>
                </div>
                <div className="bar good"><div style={{ width: `${Math.min(g.progress_percent, 100)}%` }} /></div>
                <div className="actions">
                  <ApiForm path={`/goals/${g.id}/deposit`} back="/goals" className="inline-edit">
                    <input name="amount:int" required inputMode="numeric" placeholder="مبلغ واریز" aria-label="مبلغ واریز" />
                    <button className="btn small">افزودن پس‌انداز</button>
                  </ApiForm>
                  <DeleteButton path={`/goals/${g.id}`} back="/goals" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
