import { and, desc, eq, gte, lte, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { feePayments, students } from "@/lib/schema";
import { fail, ok, parseBody, withErrorHandling } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { paymentCreateSchema } from "@/lib/validation";

export const GET = withErrorHandling(async (request: Request) => {
  const admin = await requireAdmin();
  if (!admin) return fail("Authentication required", 401);

  const url = new URL(request.url);
  const studentId = url.searchParams.get("studentId");
  const month = url.searchParams.get("month");
  const year = url.searchParams.get("year");
  const status = url.searchParams.get("status");

  const filters: SQL[] = [];
  if (studentId) filters.push(eq(feePayments.studentId, Number(studentId)));
  if (month) filters.push(eq(feePayments.billingMonth, Number(month)));
  if (year) filters.push(eq(feePayments.billingYear, Number(year)));
  if (status) filters.push(eq(feePayments.status, status));

  const where = filters.length ? and(...filters) : undefined;

  const rows = await db
    .select({
      id: feePayments.id,
      studentId: feePayments.studentId,
      studentCode: students.studentCode,
      studentName: students.fullName,
      classLevel: students.classLevel,
      billingMonth: feePayments.billingMonth,
      billingYear: feePayments.billingYear,
      amountDue: feePayments.amountDue,
      amountPaid: feePayments.amountPaid,
      paymentDate: feePayments.paymentDate,
      paymentMode: feePayments.paymentMode,
      receiptNumber: feePayments.receiptNumber,
      status: feePayments.status,
      remarks: feePayments.remarks,
    })
    .from(feePayments)
    .innerJoin(students, eq(students.id, feePayments.studentId))
    .where(where)
    .orderBy(
      desc(feePayments.billingYear),
      desc(feePayments.billingMonth),
      desc(feePayments.id),
    );

  return ok({ payments: rows });
});

export const POST = withErrorHandling(async (request: Request) => {
  const admin = await requireAdmin();
  if (!admin) return fail("Authentication required", 401);

  const body = await parseBody(request, paymentCreateSchema);
  if (body instanceof Response) return body;

  const student = await db
    .select({ id: students.id, monthlyFeeAmount: students.monthlyFeeAmount })
    .from(students)
    .where(eq(students.id, body.studentId))
    .limit(1);
  if (!student[0]) return fail("Student not found", 404);

  const existing = await db
    .select({ id: feePayments.id })
    .from(feePayments)
    .where(
      and(
        eq(feePayments.studentId, body.studentId),
        eq(feePayments.billingMonth, body.billingMonth),
        eq(feePayments.billingYear, body.billingYear),
      ),
    )
    .limit(1);

  if (existing[0]) {
    return fail("A ledger entry already exists for that month", 409);
  }

  const inserted = await db
    .insert(feePayments)
    .values({
      studentId: body.studentId,
      billingMonth: body.billingMonth,
      billingYear: body.billingYear,
      amountDue: body.amountDue,
      amountPaid: body.amountPaid,
      paymentDate: body.paymentDate || null,
      paymentMode: body.paymentMode || null,
      receiptNumber: body.receiptNumber || null,
      status: body.status,
      remarks: body.remarks || null,
    })
    .returning();

  return ok({ payment: inserted[0] }, { status: 201 });
});
