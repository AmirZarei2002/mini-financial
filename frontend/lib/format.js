import * as jalaali from "jalaali-js";

const pad = (n) => String(n).padStart(2, "0");
const fa = new Intl.NumberFormat("fa-IR");
const faPlain = new Intl.NumberFormat("fa-IR", { useGrouping: false });

export const MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
export const TYPE_LABEL = { income: "درآمد", expense: "هزینه" };
export const ACCOUNT_TYPES = { cash: "نقدی", bank: "بانکی", card: "کارت", wallet: "کیف پول" };

export const money = (n) => `${fa.format(n ?? 0)} تومان`;
export const num = (n) => fa.format(n ?? 0);

// "2026-11-10" -> "۱۴۰۵/۰۸/۱۹"
export function faDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const j = jalaali.toJalaali(y, m, d);
  return faPlain.format(j.jy) + "/" + faPlain.format(j.jm).padStart(2, "۰") + "/" + faPlain.format(j.jd).padStart(2, "۰");
}

// Persian or Arabic digits -> ASCII, separators removed.
export const toAscii = (s) =>
  String(s ?? "")
    .replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x06f0)
    .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660)
    .trim();

// "۱۴۰۵/۰۸/۱۹" -> "2026-11-10"; null when not a valid Persian date.
export function parseFaDate(s) {
  const m = toAscii(s).match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
  if (!m) return null;
  const [jy, jm, jd] = m.slice(1).map(Number);
  if (!jalaali.isValidJalaaliDate(jy, jm, jd)) return null;
  const g = jalaali.toGregorian(jy, jm, jd);
  return `${g.gy}-${pad(g.gm)}-${pad(g.gd)}`;
}

export const parseAmount = (s) => {
  const n = Number(toAscii(s).replace(/[,،٬\s]/g, ""));
  return Number.isInteger(n) ? n : NaN;
};

export const todayIso = () => new Date().toISOString().slice(0, 10);
export const todayFa = () => faDate(todayIso());

// Persian month key "1405-09".
export function currentMonth() {
  const d = new Date();
  const j = jalaali.toJalaali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return `${j.jy}-${pad(j.jm)}`;
}
export const validMonth = (k) => (/^\d{4}-\d{2}$/.test(k ?? "") ? k : currentMonth());

export function monthRange(key) {
  const [jy, jm] = key.split("-").map(Number);
  const iso = (g) => `${g.gy}-${pad(g.gm)}-${pad(g.gd)}`;
  return { from: iso(jalaali.toGregorian(jy, jm, 1)), to: iso(jalaali.toGregorian(jy, jm, jalaali.jalaaliMonthLength(jy, jm))) };
}
export function monthLabel(key) {
  const [jy, jm] = key.split("-").map(Number);
  return `${MONTHS[jm - 1]} ${faPlain.format(jy)}`;
}
export function shiftMonth(key, delta) {
  let [jy, jm] = key.split("-").map(Number);
  jm += delta;
  if (jm < 1) { jm = 12; jy--; }
  if (jm > 12) { jm = 1; jy++; }
  return `${jy}-${pad(jm)}`;
}
