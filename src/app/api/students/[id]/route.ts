import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { feePayments, guardians, students } from "@/lib/schema";
import { fail, ok, parseBody, withErrorHandling } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { guardianUpdateSchema, studentUpdateSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export const GET = withErrorHandling(
  async (_request: Request, { params }: Params) => {
    const admin = await requireAdmin();
    if (!admin) return fail("Authentication required", 401);

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return fail("Student not found", 404);

    const student = await db
      .select()
      .from(students)
      .where(eq(students.id, numericId))
      .limit(1);
    const record = student[0];
    if (!record) return fail("Student not found", 404);

    const [guardianRows, paymentRows] = await Promise.all([
      db.select().from(guardians).where(eq(guardians.studentId, numericId)),
      db
        .select()
        .from(feePayments)
        .where(eq(feePayments.studentId, numericId))
        .orderBy(
          desc(feePayments.billingYear),
          desc(feePayments.billingMonth),
        ),
    ]);

    return ok({
      student: record,
      guardian: guardianRows[0] ?? null,
      payments: paymentRows,
    });
  },
);

export const PATCH = withErrorHandling(
  async (request: Request, { params }: Params) => {
    const admin = await requireAdmin();
    if (!admin) return fail("Authentication required", 401);

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return fail("Student not found", 404);

    const body = await parseBody(request, studentUpdateSchema);
    if (body instanceof Response) return body;

    const updated = await db
      .update(students)
      .set({
        fullName: body.fullName,
        classLevel: body.classLevel,
        streamOrSubjects: body.streamOrSubjects,
        admissionDate: body.admissionDate,
        monthlyFeeAmount: body.monthlyFeeAmount,
        status: body.status,
        photoUrl: body.photoUrl || null,
        sessionYear: body.sessionYear,
      })
      .where(eq(students.id, numericId))
      .returning();

    if (!updated[0]) return fail("Student not found", 404);
    return ok({ student: updated[0] });
  },
);

export const DELETE = withErrorHandling(
  async (_request: Request, { params }: Params) => {
    const admin = await requireAdmin();
    if (!admin) return fail("Authentication required", 401);

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return fail("Student not found", 404);

    const existing = await db
      .select({ id: students.id })
      .from(students)
      .where(and(eq(students.id, numericId)))
      .limit(1);
    if (!existing[0]) return fail("Student not found", 404);

    await db.delete(students).where(eq(students.id, numericId));
    return ok({ deleted: true });
  },
);
