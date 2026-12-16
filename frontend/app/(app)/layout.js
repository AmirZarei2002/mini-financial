import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { api } from "@/lib/api";
import Nav from "@/components/Nav";

export default async function AppLayout({ children }) {
  if (!(await cookies()).get("token")) redirect("/login");
  const user = await api("/me");
  return (
    <>
      <Nav user={user} />
      <main className="container">{children}</main>
    </>
  );
}
