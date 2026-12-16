import Link from "next/link";
import { api } from "@/lib/api";
import { faDate, money, monthRange, validMonth, TYPE_LABEL } from "@/lib/format";
import ApiForm from "@/components/ApiForm";
import DeleteButton from "@/components/DeleteButton";
import ErrorNotice from "@/components/ErrorNotice";
import MonthPicker from "@/components/MonthPicker";
import TransactionFields from "@/components/TransactionFields";
import Empty from "@/components/Empty";

export default async function TransactionsPage({ searchParams }) {
  const sp = await searchParams;
  const month = validMonth(sp.month);
  const filters = Object.fromEntries(["type", "category_id", "account_id", "q"].filter((k) => sp[k]).map((k) => [k, sp[k]]));
  const query = new URLSearchParams({ ...monthRange(month), ...filters });
  const back = `/transactions?${new URLSearchParams({ month, ...filters })}`;

  const [list, accounts, categories, tags] = await Promise.all([
    api(`/transactions?${query}`), api("/accounts"), api("/categories"), api("/tags"),
  ]);
  const income = list.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = list.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  return (
    <>
      <div className="head"><h1>تراکنش‌ها</h1><MonthPicker month={month} base="/transactions" params={filters} /></div>
      <ErrorNotice error={sp.error} warning={sp.warning} />

      <section className="card">
        <h2>ثبت تراکنش</h2>
        {accounts.length === 0 ? <Empty>اول یک <Link href="/accounts">حساب</Link> بسازید.</Empty> : (
          <ApiForm path="/transactions" back={back} className="form row">
            <TransactionFields accounts={accounts} categories={categories} tags={tags} />
            <button className="btn">ثبت</button>
          </ApiForm>
        )}
      </section>

      <section className="card">
        <form className="form row filters">
          <input type="hidden" name="month" value={month} />
          <label>نوع<select name="type" defaultValue={sp.type ?? ""}><option value="">همه</option><option value="expense">هزینه</option><option value="income">درآمد</option></select></label>
          <label>دسته<select name="category_id" defaultValue={sp.category_id ?? ""}><option value="">همه</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>حساب<select name="account_id" defaultValue={sp.account_id ?? ""}><option value="">همه</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
          <label>جست‌وجو<input name="q" defaultValue={sp.q ?? ""} placeholder="توضیحات" /></label>
          <button className="btn ghost">فیلتر</button>
          <Link href={`/transactions?month=${month}`} className="btn ghost">پاک کردن</Link>
        </form>

        <p className="muted">درآمد: {money(income)} · هزینه: {money(expense)}</p>
        {list.length === 0 ? <Empty>تراکنشی با این شرایط پیدا نشد.</Empty> : (
          <table>
            <thead><tr><th>تاریخ</th><th>نوع</th><th>مبلغ</th><th>دسته</th><th>حساب</th><th>توضیح</th><th></th></tr></thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id}>
                  <td>{faDate(t.date)}</td>
                  <td className={t.type}>{TYPE_LABEL[t.type]}</td>
                  <td>{money(t.amount)}</td>
                  <td>{t.category_name}</td>
                  <td>{t.account_name}</td>
                  <td>{t.description}</td>
                  <td className="actions">
                    <Link className="btn ghost small" href={`/transactions/${t.id}?back=${encodeURIComponent(back)}`}>ویرایش</Link>
                    <DeleteButton path={`/transactions/${t.id}`} back={back} />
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
