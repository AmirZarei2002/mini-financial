import { api } from "@/lib/api";
import { faDate, money, todayFa, TYPE_LABEL } from "@/lib/format";
import ApiForm from "@/components/ApiForm";
import DeleteButton from "@/components/DeleteButton";
import ErrorNotice from "@/components/ErrorNotice";
import Empty from "@/components/Empty";

const FREQ = { daily: "روزانه", weekly: "هفتگی", monthly: "ماهانه", yearly: "سالانه" };

export default async function RecurringPage({ searchParams }) {
  const { error, warning } = await searchParams;
  const [items, accounts, categories] = await Promise.all([api("/recurring"), api("/accounts"), api("/categories")]);
  const cat = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const acc = Object.fromEntries(accounts.map((a) => [a.id, a.name]));
  return (
    <>
      <div className="head">
        <h1>تراکنش‌های تکراری</h1>
        <ApiForm path="/recurring/run-due" back="/recurring" className="inline"><button className="btn">اجرای موارد سررسید شده</button></ApiForm>
      </div>
      <ErrorNotice error={error} warning={warning} />
      <section className="card">
        <h2>تعریف تراکنش تکراری</h2>
        <ApiForm path="/recurring" back="/recurring" className="form row">
          <label>نوع<select name="type"><option value="expense">هزینه</option><option value="income">درآمد</option></select></label>
          <label>مبلغ (تومان)<input name="amount:int" required inputMode="numeric" /></label>
          <label>حساب<select name="account_id:int">{accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
          <label>دسته<select name="category_id:int">{categories.map((c) => <option key={c.id} value={c.id}>{c.name} ({TYPE_LABEL[c.type]})</option>)}</select></label>
          <label>تکرار<select name="frequency" defaultValue="monthly">{Object.entries(FREQ).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>شروع<input name="start_on:date" required defaultValue={todayFa()} /></label>
          <label>توضیح<input name="description:str" placeholder="مثلا اجاره خانه" /></label>
          <button className="btn">ثبت</button>
        </ApiForm>
      </section>
      <section className="card">
        {items.length === 0 ? <Empty>تراکنش تکراری ندارید.</Empty> : (
          <table>
            <thead><tr><th>توضیح</th><th>نوع</th><th>مبلغ</th><th>دسته</th><th>حساب</th><th>تکرار</th><th>اجرای بعدی</th><th></th></tr></thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id} className={r.is_active ? "" : "muted"}>
                  <td>{r.description}</td><td className={r.type}>{TYPE_LABEL[r.type]}</td><td>{money(r.amount)}</td>
                  <td>{cat[r.category_id]}</td><td>{acc[r.account_id]}</td><td>{FREQ[r.frequency]}</td>
                  <td>{r.is_active ? faDate(r.next_run_on) : "متوقف"}</td>
                  <td className="actions">
                    <ApiForm path={`/recurring/${r.id}/${r.is_active ? "pause" : "resume"}`} back="/recurring" className="inline">
                      <button className="btn ghost small">{r.is_active ? "توقف" : "ادامه"}</button>
                    </ApiForm>
                    {r.is_active && (
                      <ApiForm path={`/recurring/${r.id}/run`} back="/recurring" className="inline"><button className="btn ghost small">اجرا</button></ApiForm>
                    )}
                    <DeleteButton path={`/recurring/${r.id}`} back="/recurring" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
