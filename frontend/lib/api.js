import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const API = process.env.API_URL ?? "http://localhost:3000/api/v1";

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.errors?.[0]?.errors?.[0] ?? body?.message ?? "خطای ناشناخته");
    this.status = status;
  }
}

// Calls the NestJS API with the signed-in user's token (kept in an httpOnly cookie).
export async function api(path, { method = "GET", body } = {}) {
  const token = (await cookies()).get("token")?.value;
  const res = await fetch(API + path, {
    method,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && !path.startsWith("/auth/")) redirect("/login");
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}
