import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { guardians } from "@/lib/schema";
import { fail, ok, parseBody, withErrorHandling } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { guardianUpdateSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export const PUT = withErrorHandling(
  async (request: Request, { params }: Params) => {
    const admin = await requireAdmin();
    if (!admin) return fail("Authentication required", 401);

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return fail("Student not found", 404);

    const body = await parseBody(request, guardianUpdateSchema);
    if (body instanceof Response) return body;

    const updated = await db
      .update(guardians)
      .set({
        primaryGuardianName: body.primaryGuardianName,
        relation: body.relation,
        phone: body.phone,
        alternatePhone: body.alternatePhone || null,
        email: body.email || null,
        residentialAddress: body.residentialAddress,
        occupationOrNotes: body.occupationOrNotes || null,
      })
      .where(eq(guardians.studentId, numericId))
      .returning();

    if (!updated[0]) {
      const created = await db
        .insert(guardians)
        .values({
          studentId: numericId,
          primaryGuardianName: body.primaryGuardianName,
          relation: body.relation,
          phone: body.phone,
          alternatePhone: body.alternatePhone || null,
          email: body.email || null,
          residentialAddress: body.residentialAddress,
          occupationOrNotes: body.occupationOrNotes || null,
        })
        .returning();
      return ok({ guardian: created[0] });
    }

    return ok({ guardian: updated[0] });
  },
);
