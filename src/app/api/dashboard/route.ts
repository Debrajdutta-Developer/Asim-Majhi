import { fail, ok, withErrorHandling } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { getDashboardData } from "@/lib/dashboard";

export const GET = withErrorHandling(async (request: Request) => {
  const admin = await requireAdmin();
  if (!admin) return fail("Authentication required", 401);

  const url = new URL(request.url);
  const now = new Date();
  const year = Number(url.searchParams.get("year")) || now.getFullYear();
  const month = Number(url.searchParams.get("month")) || now.getMonth() + 1;

  const data = await getDashboardData(year, month);
  return ok(data);
});
