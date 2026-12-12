import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/sign-in?redirectTo=/admin");
  }

  return (
    <AdminShell
      name={session.name}
      email={session.email}
      role={session.role}
      designation={session.designation}
    >
      {children}
    </AdminShell>
  );
}
