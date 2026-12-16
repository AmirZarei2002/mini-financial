import Link from "next/link";
import { monthLabel, shiftMonth } from "@/lib/format";

// Previous / next Persian month links that keep the page's other query params.
export default function MonthPicker({ month, base, params = {} }) {
  const href = (m) => `${base}?${new URLSearchParams({ ...params, month: m })}`;
  return (
    <div className="month">
      <Link className="btn ghost small" href={href(shiftMonth(month, -1))}>ماه قبل</Link>
      <strong>{monthLabel(month)}</strong>
      <Link className="btn ghost small" href={href(shiftMonth(month, 1))}>ماه بعد</Link>
    </div>
  );
}
