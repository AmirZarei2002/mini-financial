import { faDate, todayFa } from "@/lib/format";

// Shared fields for adding and editing a transaction.
export default function TransactionFields({ accounts, categories, tags, t = {} }) {
  return (
    <>
      <label>نوع
        <select name="type" defaultValue={t.type ?? "expense"}>
          <option value="expense">هزینه</option>
          <option value="income">درآمد</option>
        </select>
      </label>
      <label>مبلغ (تومان)<input name="amount:int" required inputMode="numeric" defaultValue={t.amount ?? ""} /></label>
      <label>حساب
        <select name="account_id:int" defaultValue={t.account_id}>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </label>
      <label>دسته
        <select name="category_id:int" defaultValue={t.category_id}>
          <optgroup label="هزینه">{categories.filter((c) => c.type === "expense").map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>
          <optgroup label="درآمد">{categories.filter((c) => c.type === "income").map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>
        </select>
      </label>
      <label>تاریخ<input name="date:date" required defaultValue={t.date ? faDate(t.date) : todayFa()} placeholder="۱۴۰۵/۰۹/۲۵" /></label>
      <label>توضیح<input name="description:str" defaultValue={t.description ?? ""} /></label>
      {tags.length > 0 && (
        <label>برچسب‌ها
          <select name="tag_ids:ints" multiple defaultValue={(t.tag_ids ?? []).map(String)}>
            {tags.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </label>
      )}
    </>
  );
}
