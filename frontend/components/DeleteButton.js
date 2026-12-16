"use client";
import { submit } from "@/lib/actions";

export default function DeleteButton({ path, back, label = "حذف", question = "از حذف این مورد مطمئن هستید؟" }) {
  return (
    <form action={submit} onSubmit={(e) => { if (!confirm(question)) e.preventDefault(); }} className="inline">
      <input type="hidden" name="_path" value={path} />
      <input type="hidden" name="_method" value="DELETE" />
      <input type="hidden" name="_back" value={back} />
      <button className="btn danger small">{label}</button>
    </form>
  );
}
