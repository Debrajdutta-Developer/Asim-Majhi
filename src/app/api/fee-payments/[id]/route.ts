import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { feePayments } from "@/lib/schema";
import { fail, ok, parseBody, withErrorHandling } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { paymentUpdateSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export const PATCH = withErrorHandling(
  async (request: Request, { params }: Params) => {
    const admin = await requireAdmin();
    if (!admin) return fail("Authentication required", 401);

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return fail("Ledger entry not found", 404);

    const body = await parseBody(request, paymentUpdateSchema);
    if (body instanceof Response) return body;

    const updated = await db
      .update(feePayments)
      .set({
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
      .where(eq(feePayments.id, numericId))
      .returning();

    if (!updated[0]) return fail("Ledger entry not found", 404);
    return ok({ payment: updated[0] });
  },
);

export const DELETE = withErrorHandling(
  async (_request: Request, { params }: Params) => {
    const admin = await requireAdmin();
    if (!admin) return fail("Authentication required", 401);

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return fail("Ledger entry not found", 404);

    const deleted = await db
      .delete(feePayments)
      .where(eq(feePayments.id, numericId))
      .returning();
    if (!deleted[0]) return fail("Ledger entry not found", 404);
    return ok({ deleted: true });
  },
);
