import { submit } from "@/lib/actions";

// A form that sends its fields to the API through the `submit` server action.
export default function ApiForm({ path, method = "POST", back, next, className = "form", children }) {
  return (
    <form action={submit} className={className}>
      <input type="hidden" name="_path" value={path} />
      <input type="hidden" name="_method" value={method} />
      <input type="hidden" name="_back" value={back} />
      {next && <input type="hidden" name="_next" value={next} />}
      {children}
    </form>
  );
}
