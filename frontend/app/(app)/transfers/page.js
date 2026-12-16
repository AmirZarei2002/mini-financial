import { api } from "@/lib/api";
import { faDate, money, todayFa } from "@/lib/format";
import ApiForm from "@/components/ApiForm";
import DeleteButton from "@/components/DeleteButton";
import ErrorNotice from "@/components/ErrorNotice";
import Empty from "@/components/Empty";

export default async function TransfersPage({ searchParams }) {
  const { error } = await searchParams;
  const [transfers, accounts] = await Promise.all([api("/transfers"), api("/accounts")]);
  const name = Object.fromEntries(accounts.map((a) => [a.id, a.name]));
  const options = accounts.map((a) => <option key={a.id} value={a.id}>{a.name} ({money(a.current_balance)})</option>);
  return (
    <>
      <h1>انتقال بین حساب‌ها</h1>
      <ErrorNotice error={error} />
      <section className="card">
        <h2>انتقال جدید</h2>
        {accounts.length < 2 ? <Empty>برای انتقال دست‌کم دو حساب لازم است.</Empty> : (
          <ApiForm path="/transfers" back="/transfers" className="form row">
            <label>از حساب<select name="from_account_id:int">{options}</select></label>
            <label>به حساب<select name="to_account_id:int" defaultValue={accounts[1].id}>{options}</select></label>
            <label>مبلغ (تومان)<input name="amount:int" required inputMode="numeric" /></label>
            <label>تاریخ<input name="date:date" required defaultValue={todayFa()} /></label>
            <label>توضیح<input name="description:str" /></label>
            <button className="btn">انتقال</button>
          </ApiForm>
        )}
      </section>
      <section className="card">
        {transfers.length === 0 ? <Empty>هنوز انتقالی ثبت نشده.</Empty> : (
          <table>
            <thead><tr><th>تاریخ</th><th>از</th><th>به</th><th>مبلغ</th><th>توضیح</th><th></th></tr></thead>
            <tbody>
              {transfers.map((t) => (
                <tr key={t.id}>
                  <td>{faDate(t.date)}</td><td>{name[t.from_account_id]}</td><td>{name[t.to_account_id]}</td>
                  <td>{money(t.amount)}</td><td>{t.description}</td>
                  <td><DeleteButton path={`/transfers/${t.id}`} back="/transfers" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
