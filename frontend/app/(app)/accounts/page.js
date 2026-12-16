import { api } from "@/lib/api";
import { money, ACCOUNT_TYPES } from "@/lib/format";
import ApiForm from "@/components/ApiForm";
import DeleteButton from "@/components/DeleteButton";
import ErrorNotice from "@/components/ErrorNotice";
import Empty from "@/components/Empty";

export default async function AccountsPage({ searchParams }) {
  const { error } = await searchParams;
  const accounts = await api("/accounts");
  return (
    <>
      <h1>حساب‌ها</h1>
      <ErrorNotice error={error} />
      <section className="card">
        <h2>حساب جدید</h2>
        <ApiForm path="/accounts" back="/accounts" className="form row">
          <label>نام<input name="name" required /></label>
          <label>نوع<select name="type">{Object.entries(ACCOUNT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>موجودی اولیه (تومان)<input name="initial_balance:int" defaultValue="0" inputMode="numeric" /></label>
          <button className="btn">ساخت</button>
        </ApiForm>
      </section>
      <section className="card">
        {accounts.length === 0 ? <Empty>هنوز حسابی ندارید.</Empty> : (
          <table>
            <thead><tr><th>نام</th><th>نوع</th><th>موجودی اولیه</th><th>موجودی فعلی</th><th></th></tr></thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id}>
                  <td>
                    <ApiForm path={`/accounts/${a.id}`} method="PUT" back="/accounts" className="inline-edit">
                      <input name="name" defaultValue={a.name} required aria-label="نام حساب" />
                      <button className="btn ghost small">ذخیره</button>
                    </ApiForm>
                  </td>
                  <td>{ACCOUNT_TYPES[a.type]}</td>
                  <td>{money(a.initial_balance)}</td>
                  <td className={a.current_balance < 0 ? "neg" : ""}>{money(a.current_balance)}</td>
                  <td><DeleteButton path={`/accounts/${a.id}`} back="/accounts" question="حساب و همه تراکنش‌هایش حذف شود؟" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
