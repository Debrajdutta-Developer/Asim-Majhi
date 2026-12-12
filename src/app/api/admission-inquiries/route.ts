import { db } from "@/lib/db";
import { admissionInquiries } from "@/lib/schema";
import { fail, ok, parseBody, withErrorHandling } from "@/lib/api";
import { admissionInquiryServerSchema } from "@/lib/validation";

export const POST = withErrorHandling(async (request: Request) => {
  const body = await parseBody(request, admissionInquiryServerSchema);
  if (body instanceof Response) return body;

  const inserted = await db
    .insert(admissionInquiries)
    .values({
      parentName: body.parentName,
      phone: body.phone,
      email: body.email || null,
      studentName: body.studentName || null,
      desiredClass: body.desiredClass || null,
      message: body.message || null,
    })
    .returning();

  return ok(
    { inquiry: { id: inserted[0].id, status: inserted[0].status } },
    { status: 201 },
  );
});
