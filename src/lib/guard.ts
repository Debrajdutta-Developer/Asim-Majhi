import { getAdminSession } from "@/lib/session";

export async function requireAdmin() {
  const session = await getAdminSession();
  return session;
}
