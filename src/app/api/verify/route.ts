import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { students } from "@/lib/schema";
import { fail, ok, parseBody, withErrorHandling } from "@/lib/api";
import { verifySchema } from "@/lib/validation";

export const POST = withErrorHandling(async (request: Request) => {
  const body = await parseBody(request, verifySchema);
  if (body instanceof Response) return body;

  const code = body.studentCode.toUpperCase();

  const rows = await db
    .select({
      id: students.id,
      studentCode: students.studentCode,
      fullName: students.fullName,
      classLevel: students.classLevel,
      streamOrSubjects: students.streamOrSubjects,
      status: students.status,
      sessionYear: students.sessionYear,
      admissionDate: students.admissionDate,
      photoUrl: students.photoUrl,
      mentorName: sql<string>`'Asim Majhi'`,
      academy: sql<string>`'MAJHI INSTITUTION OF HUMANITIES & LETTERS'`,
    })
    .from(students)
    .where(eq(sql`upper(${students.studentCode})`, code))
    .limit(1);

  const record = rows[0];
  if (!record) {
    return fail("No pass matches that code. Check the code and try again.", 404);
  }

  return ok({ pass: record });
});
