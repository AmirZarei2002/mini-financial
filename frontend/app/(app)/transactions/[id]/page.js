import Link from "next/link";
import { notFound } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import ApiForm from "@/components/ApiForm";
import ErrorNotice from "@/components/ErrorNotice";
import TransactionFields from "@/components/TransactionFields";

export default async function EditTransaction({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const done = sp.back?.startsWith("/transactions") ? sp.back : "/transactions";
  let t;
  try { t = await api(`/transactions/${id}`); } catch (e) { if (e instanceof ApiError && e.status === 404) notFound(); throw e; }
  const [accounts, categories, tags] = await Promise.all([api("/accounts"), api("/categories"), api("/tags")]);

  return (
    <section className="card narrow">
      <h1>ویرایش تراکنش</h1>
      <ErrorNotice error={sp.error} />
      <ApiForm path={`/transactions/${id}`} method="PUT" back={`/transactions/${id}?back=${encodeURIComponent(done)}`} next={done}>
        <TransactionFields accounts={accounts} categories={categories} tags={tags} t={t} />
        <div className="actions"><button className="btn">ذخیره</button><Link className="btn ghost" href={done}>انصراف</Link></div>
      </ApiForm>
    </section>
  );
}
