import { api } from "@/lib/api";
import { TYPE_LABEL } from "@/lib/format";
import ApiForm from "@/components/ApiForm";
import DeleteButton from "@/components/DeleteButton";
import ErrorNotice from "@/components/ErrorNotice";

export default async function CategoriesPage({ searchParams }) {
  const { error } = await searchParams;
  const categories = await api("/categories");
  return (
    <>
      <h1>دسته‌ها</h1>
      <ErrorNotice error={error} />
      <section className="card">
        <h2>دسته جدید</h2>
        <ApiForm path="/categories" back="/categories" className="form row">
          <label>نام<input name="name" required /></label>
          <label>نوع<select name="type"><option value="expense">هزینه</option><option value="income">درآمد</option></select></label>
          <label>رنگ<input name="color" type="color" defaultValue="#607d8b" /></label>
          <button className="btn">ساخت</button>
        </ApiForm>
      </section>
      {["expense", "income"].map((type) => (
        <section className="card" key={type}>
          <h2>دسته‌های {TYPE_LABEL[type]}</h2>
          <table>
            <tbody>
              {categories.filter((c) => c.type === type).map((c) => (
                <tr key={c.id}>
                  <td><span className="dot" style={{ background: c.color ?? "#999" }} /></td>
                  <td>
                    {c.is_default ? c.name : (
                      <ApiForm path={`/categories/${c.id}`} method="PUT" back="/categories" className="inline-edit">
                        <input name="name" defaultValue={c.name} required aria-label="نام دسته" />
                        <button className="btn ghost small">ذخیره</button>
                      </ApiForm>
                    )}
                  </td>
                  <td>{c.is_default ? <span className="muted">پیش‌فرض</span> : <DeleteButton path={`/categories/${c.id}`} back="/categories" />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </>
  );
}
