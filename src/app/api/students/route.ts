import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { feePayments, guardians, students } from "@/lib/schema";
import { fail, ok, parseBody, withErrorHandling } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { studentCreateSchema } from "@/lib/validation";

export const GET = withErrorHandling(async (request: Request) => {
  const admin = await requireAdmin();
  if (!admin) return fail("Authentication required", 401);

  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim();
  const classLevel = url.searchParams.get("class")?.trim();
  const status = url.searchParams.get("status")?.trim();
  const paymentStatus = url.searchParams.get("paymentStatus")?.trim();

  const filters: SQL[] = [];
  if (search) {
    filters.push(
      or(
        ilike(students.fullName, `%${search}%`),
        ilike(students.studentCode, `%${search}%`),
        ilike(students.streamOrSubjects, `%${search}%`),
      )!,
    );
  }
  if (classLevel) filters.push(eq(students.classLevel, classLevel));
  if (status) filters.push(eq(students.status, status));

  const paymentFilter = paymentStatus?.trim() || undefined;

  const where = filters.length ? and(...filters) : undefined;

  const rows = await db
    .select({
      id: students.id,
      studentCode: students.studentCode,
      fullName: students.fullName,
      classLevel: students.classLevel,
      streamOrSubjects: students.streamOrSubjects,
      admissionDate: students.admissionDate,
      monthlyFeeAmount: students.monthlyFeeAmount,
      status: students.status,
      photoUrl: students.photoUrl,
      sessionYear: students.sessionYear,
      createdAt: students.createdAt,
      guardianName: guardians.primaryGuardianName,
      guardianPhone: guardians.phone,
      totalDue: sql<number>`coalesce(sum(${feePayments.amountDue}), 0)::int`,
      totalPaid: sql<number>`coalesce(sum(${feePayments.amountPaid}), 0)::int`,
      unsettledEntries: sql<number>`count(${feePayments.id}) filter (where ${feePayments.status} <> 'Paid')::int`,
    })
    .from(students)
    .leftJoin(guardians, eq(guardians.studentId, students.id))
    .leftJoin(feePayments, eq(feePayments.studentId, students.id))
    .where(where)
    .groupBy(students.id, guardians.id)
    .orderBy(desc(students.id));

  const filtered = paymentFilter
    ? rows.filter((row) => {
        const outstanding = Number(row.totalDue) - Number(row.totalPaid);
        if (paymentFilter === "Paid") return outstanding <= 0 && row.unsettledEntries === 0;
        if (paymentFilter === "Dues") return outstanding > 0;
        return true;
      })
    : rows;

  return ok({ students: filtered });
});

export const POST = withErrorHandling(async (request: Request) => {
  const admin = await requireAdmin();
  if (!admin) return fail("Authentication required", 401);

  const body = await parseBody(request, studentCreateSchema);
  if (body instanceof Response) return body;

  const year = new Date().getFullYear();
  const prefix = `MI-${String(year).slice(-2)}`;
  const last = await db
    .select({ id: students.id })
    .from(students)
    .orderBy(desc(students.id))
    .limit(1);
  const nextId = (last[0]?.id ?? 0) + 1;
  const studentCode = `${prefix}-${String(nextId).padStart(4, "0")}`;

  const inserted = await db
    .insert(students)
    .values({
      studentCode,
      fullName: body.fullName,
      classLevel: body.classLevel,
      streamOrSubjects: body.streamOrSubjects,
      admissionDate: body.admissionDate,
      monthlyFeeAmount: body.monthlyFeeAmount,
      status: body.status,
      photoUrl: body.photoUrl || null,
      sessionYear: body.sessionYear,
    })
    .returning();

  const created = inserted[0];
  if (!created) return fail("Could not create the student record", 500);

  await db.insert(guardians).values({
    studentId: created.id,
    primaryGuardianName: body.guardian.primaryGuardianName,
    relation: body.guardian.relation,
    phone: body.guardian.phone,
    alternatePhone: body.guardian.alternatePhone || null,
    email: body.guardian.email || null,
    residentialAddress: body.guardian.residentialAddress,
    occupationOrNotes: body.guardian.occupationOrNotes || null,
  });

  return ok({ student: created }, { status: 201 });
});
