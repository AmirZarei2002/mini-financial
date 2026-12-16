"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { api, ApiError } from "./api";
import { parseAmount, parseFaDate } from "./format";

// Every form posts here. Hidden fields:
//   _path    API path, e.g. "/transactions" or "/transactions/5"
//   _method  POST | PUT | DELETE (default POST)
//   _back    page to return to (errors come back as ?error=...)
//   _next    page to go to on success (default _back)
// Other fields become the JSON body. Name suffixes convert values:
//   ":int" (amounts, ids), ":date" (Persian date -> YYYY-MM-DD), ":ints" (multi-select ids), ":bool".
export async function submit(formData) {
  const path = formData.get("_path");
  const method = formData.get("_method") ?? "POST";
  const back = formData.get("_back") ?? "/";
  const next = formData.get("_next") ?? back;
  const body = {};
  let error = null;
  let result = null;

  for (const [rawKey, value] of formData.entries()) {
    if (rawKey.startsWith("_") || rawKey.startsWith("$ACTION")) continue;
    const [key, kind] = rawKey.split(":");
    if (kind === "ints") { (body[key] ??= []).push(Number(value)); continue; }
    if (value === "") { if (kind === "date" || kind === "str") body[key] = null; continue; }
    if (kind === "int") {
      const n = parseAmount(value);
      if (Number.isNaN(n)) error ??= "عدد وارد شده معتبر نیست";
      body[key] = n;
    } else if (kind === "date") {
      const d = parseFaDate(value);
      if (!d) error ??= "تاریخ را به شکل ۱۴۰۵/۰۹/۲۵ وارد کنید";
      body[key] = d;
    } else if (kind === "bool") body[key] = value === "1";
    else body[key] = value;
  }

  if (!error) {
    try {
      result = await api(path, { method, body: method === "DELETE" ? undefined : body });
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      error = e.message;
    }
  }
  if (error) redirect(`${back}${back.includes("?") ? "&" : "?"}error=${encodeURIComponent(error)}`);
  revalidatePath("/", "layout");
  // Spending over a budget limit (R6): show the warning on the next page.
  const alerts = result?.budget_alerts ?? [];
  redirect(alerts.length ? `${next}${next.includes("?") ? "&" : "?"}warning=${encodeURIComponent(alerts.join(" | "))}` : next);
}

async function auth(formData, path, body) {
  let res;
  try {
    res = await api(path, { method: "POST", body });
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    const back = path.endsWith("login") ? "/login" : "/register";
    redirect(`${back}?error=${encodeURIComponent(e.message)}`);
  }
  (await cookies()).set("token", res.token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  redirect("/");
}

export async function login(formData) {
  await auth(formData, "/auth/login", { email: formData.get("email"), password: formData.get("password") });
}

export async function register(formData) {
  await auth(formData, "/auth/register", {
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
}

export async function logout() {
  try { await api("/auth/logout", { method: "POST" }); } catch {}
  (await cookies()).delete("token");
  redirect("/login");
}
