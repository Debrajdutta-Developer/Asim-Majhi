import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "./auth";
import { db } from "./db";
import { adminUsers } from "./schema";

export type AdminSession = {
  userId: string;
  email: string;
  name: string;
  role: string;
  designation: string | null;
};

export async function getSession() {
  const h = await headers();
  return auth.api.getSession({ headers: h });
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const session = await getSession();
  if (!session?.user?.email) return null;

  const record = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, session.user.email.toLowerCase()))
    .limit(1);

  const admin = record[0];
  if (!admin || admin.isActive !== 1) return null;

  return {
    userId: session.user.id,
    email: session.user.email,
    name: admin.fullName,
    role: admin.role,
    designation: admin.designation,
  };
}
