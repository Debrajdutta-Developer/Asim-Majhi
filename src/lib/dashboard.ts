import { db } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { feePayments, students } from "@/lib/schema";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export type DashboardData = {
  period: { year: number; month: number; label: string };
  summary: {
    totalCollected: number;
    totalDue: number;
    pendingAmount: number;
    collectionRate: number;
    momChange: number | null;
    studentCount: number;
    activeStudents: number;
    pendingEntries: number;
  };
  trend: { label: string; collected: number; due: number }[];
  classBreakdown: { classLevel: string; collected: number; pending: number }[];
  modeBreakdown: { mode: string; amount: number }[];
};

export async function getDashboardData(
  year: number,
  month: number,
): Promise<DashboardData> {
  const rows = await db
    .select({
      billingMonth: feePayments.billingMonth,
      billingYear: feePayments.billingYear,
      amountDue: feePayments.amountDue,
      amountPaid: feePayments.amountPaid,
      status: feePayments.status,
      paymentMode: feePayments.paymentMode,
      classLevel: students.classLevel,
    })
    .from(feePayments)
    .innerJoin(students, eq(students.id, feePayments.studentId))
    .where(sql`${feePayments.billingYear} >= ${year - 1}`);

  const current = rows.filter(
    (r) => r.billingYear === year && r.billingMonth === month,
  );

  const sum = (list: typeof rows, key: "amountDue" | "amountPaid") =>
    list.reduce((acc, r) => acc + Number(r[key] ?? 0), 0);

  const totalDue = sum(current, "amountDue");
  const totalPaid = sum(current, "amountPaid");
  const collectionRate = totalDue > 0 ? Math.round((totalPaid / totalDue) * 100) : 0;

  const trendMap = new Map<
    string,
    { month: number; year: number; collected: number; due: number }
  >();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(year, month - 1 - i, 1));
    trendMap.set(`${d.getUTCFullYear()}-${d.getUTCMonth() + 1}`, {
      month: d.getUTCMonth() + 1,
      year: d.getUTCFullYear(),
      collected: 0,
      due: 0,
    });
  }
  for (const r of rows) {
    const bucket = trendMap.get(`${r.billingYear}-${r.billingMonth}`);
    if (bucket) {
      bucket.collected += Number(r.amountPaid ?? 0);
      bucket.due += Number(r.amountDue ?? 0);
    }
  }
  const trend = [...trendMap.values()]
    .sort((a, b) => a.year - b.year || a.month - b.month)
    .map((b) => ({
      label: `${MONTH_NAMES[b.month - 1]} ${String(b.year).slice(2)}`,
      collected: b.collected,
      due: b.due,
    }));

  const byClass = new Map<string, { due: number; paid: number }>();
  for (const r of current) {
    const bucket = byClass.get(r.classLevel) ?? { due: 0, paid: 0 };
    bucket.due += Number(r.amountDue ?? 0);
    bucket.paid += Number(r.amountPaid ?? 0);
    byClass.set(r.classLevel, bucket);
  }
  const classBreakdown = [...byClass.entries()]
    .map(([classLevel, v]) => ({
      classLevel,
      collected: v.paid,
      pending: Math.max(0, v.due - v.paid),
    }))
    .sort((a, b) => b.collected - a.collected);

  const byMode = new Map<string, number>();
  for (const r of current) {
    if (!r.paymentMode) continue;
    byMode.set(r.paymentMode, (byMode.get(r.paymentMode) ?? 0) + Number(r.amountPaid ?? 0));
  }
  const modeBreakdown = [...byMode.entries()]
    .map(([mode, amount]) => ({ mode, amount }))
    .sort((a, b) => b.amount - a.amount);

  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const previousCollected = sum(
    rows.filter((r) => r.billingYear === prevYear && r.billingMonth === prevMonth),
    "amountPaid",
  );
  const momChange =
    previousCollected > 0
      ? Math.round(((totalPaid - previousCollected) / previousCollected) * 100)
      : null;

  const counts = await db
    .select({
      total: sql<number>`count(*)::int`,
      active: sql<number>`count(*) filter (where ${students.status} = 'Active')::int`,
    })
    .from(students);

  return {
    period: { year, month, label: `${MONTH_NAMES[month - 1]} ${year}` },
    summary: {
      totalCollected: totalPaid,
      totalDue,
      pendingAmount: Math.max(0, totalDue - totalPaid),
      collectionRate,
      momChange,
      studentCount: counts[0]?.total ?? 0,
      activeStudents: counts[0]?.active ?? 0,
      pendingEntries: current.filter((r) => r.status !== "Paid").length,
    },
    trend,
    classBreakdown,
    modeBreakdown,
  };
}
