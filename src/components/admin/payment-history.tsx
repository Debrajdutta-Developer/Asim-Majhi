"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAYMENT_MODES, PAYMENT_STATUSES } from "@/lib/academy";
import { apiFetch } from "@/lib/api-client";
import { formatDate, formatINR, formatMonth } from "@/lib/format";

export type PaymentRow = {
  id: number;
  studentId: number;
  studentCode: string;
  studentName: string;
  classLevel: string;
  billingMonth: number;
  billingYear: number;
  amountDue: number;
  amountPaid: number;
  paymentDate: string | null;
  paymentMode: string | null;
  receiptNumber: string | null;
  status: string;
  remarks: string | null;
};

export function statusVariant(status: string) {
  if (status === "Paid") return "default" as const;
  if (status === "Partial") return "secondary" as const;
  return "destructive" as const;
}

type Draft = {
  amountDue: number;
  amountPaid: number;
  status: string;
  paymentMode: string;
  paymentDate: string;
  receiptNumber: string;
  remarks: string;
};

export function PaymentEditorDialog({
  payment,
  trigger,
}: {
  payment: PaymentRow;
  trigger: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>({
    amountDue: payment.amountDue,
    amountPaid: payment.amountPaid,
    status: payment.status,
    paymentMode: payment.paymentMode ?? "",
    paymentDate: payment.paymentDate ?? "",
    receiptNumber: payment.receiptNumber ?? "",
    remarks: payment.remarks ?? "",
  });

  const mutation = useMutation({
    mutationFn: () =>
      apiFetch(`/api/fee-payments/${payment.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          billingMonth: payment.billingMonth,
          billingYear: payment.billingYear,
          amountDue: draft.amountDue,
          amountPaid: draft.amountPaid,
          paymentDate: draft.paymentDate,
          paymentMode: draft.paymentMode,
          receiptNumber: draft.receiptNumber,
          status: draft.status,
          remarks: draft.remarks,
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["payments"] });
      await queryClient.invalidateQueries({ queryKey: ["student"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Ledger entry updated");
      setOpen(false);
    },
    onError: (error: Error) => {
      toast.error("Could not update the ledger entry", {
        description: error.message,
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Record payment — {payment.studentName}
          </DialogTitle>
          <DialogDescription>
            {formatMonth(payment.billingMonth, payment.billingYear)} ·{" "}
            {payment.studentCode}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`amountPaid-${payment.id}`}>Amount paid (₹)</Label>
              <Input
                id={`amountPaid-${payment.id}`}
                type="number"
                inputMode="numeric"
                min={0}
                value={draft.amountPaid}
                onChange={(event) =>
                  setDraft((d) => ({ ...d, amountPaid: Number(event.target.value || 0) }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`amountDue-${payment.id}`}>Amount due (₹)</Label>
              <Input
                id={`amountDue-${payment.id}`}
                type="number"
                inputMode="numeric"
                min={0}
                value={draft.amountDue}
                onChange={(event) =>
                  setDraft((d) => ({ ...d, amountDue: Number(event.target.value || 0) }))
                }
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`status-${payment.id}`}>Status</Label>
              <Select
                value={draft.status}
                onValueChange={(value) => setDraft((d) => ({ ...d, status: value }))}
              >
                <SelectTrigger id={`status-${payment.id}`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`mode-${payment.id}`}>Payment mode</Label>
              <Select
                value={draft.paymentMode || undefined}
                onValueChange={(value) => setDraft((d) => ({ ...d, paymentMode: value }))}
              >
                <SelectTrigger id={`mode-${payment.id}`} className="w-full">
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_MODES.map((mode) => (
                    <SelectItem key={mode} value={mode}>
                      {mode}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`date-${payment.id}`}>Payment date</Label>
              <Input
                id={`date-${payment.id}`}
                type="date"
                value={draft.paymentDate}
                onChange={(event) =>
                  setDraft((d) => ({ ...d, paymentDate: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`receipt-${payment.id}`}>Receipt number</Label>
              <Input
                id={`receipt-${payment.id}`}
                value={draft.receiptNumber}
                onChange={(event) =>
                  setDraft((d) => ({ ...d, receiptNumber: event.target.value }))
                }
                placeholder="MI-26-0001"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`remarks-${payment.id}`}>Remarks</Label>
            <Input
              id={`remarks-${payment.id}`}
              value={draft.remarks}
              onChange={(event) =>
                setDraft((d) => ({ ...d, remarks: event.target.value }))
              }
              placeholder="Optional note"
            />
          </div>

          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="w-full"
          >
            {mutation.isPending ? "Saving…" : "Save ledger entry"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function PaymentHistoryTable({
  payments,
}: {
  payments: {
    id: number;
    billingMonth: number;
    billingYear: number;
    amountDue: number;
    amountPaid: number;
    paymentDate: string | null;
    paymentMode: string | null;
    receiptNumber: string | null;
    status: string;
    remarks: string | null;
  }[];
}) {
  if (!payments.length) {
    return (
      <div className="rounded-xl border border-dashed border-border/70 bg-card/40 p-10 text-center">
        <p className="font-display text-xl text-foreground">No ledger entries yet</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          Record the first monthly fee from the Fee Ledger page.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border/70">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-card/60 text-left text-xs uppercase tracking-[0.14em] text-muted-foreground">
          <tr>
            <th className="px-5 py-3.5 font-medium">Period</th>
            <th className="px-5 py-3.5 text-right font-medium">Due</th>
            <th className="px-5 py-3.5 text-right font-medium">Paid</th>
            <th className="px-5 py-3.5 font-medium">Mode</th>
            <th className="px-5 py-3.5 font-medium">Date</th>
            <th className="px-5 py-3.5 font-medium">Receipt</th>
            <th className="px-5 py-3.5 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td className="px-5 py-4 text-foreground">
                {formatMonth(payment.billingMonth, payment.billingYear)}
              </td>
              <td className="px-5 py-4 text-right tabular-nums text-muted-foreground">
                {formatINR(payment.amountDue)}
              </td>
              <td className="px-5 py-4 text-right tabular-nums text-foreground">
                {formatINR(payment.amountPaid)}
              </td>
              <td className="px-5 py-4 text-muted-foreground">
                {payment.paymentMode ?? "—"}
              </td>
              <td className="px-5 py-4 text-muted-foreground">
                {formatDate(payment.paymentDate)}
              </td>
              <td className="px-5 py-4 tabular-nums text-muted-foreground">
                {payment.receiptNumber ?? "—"}
              </td>
              <td className="px-5 py-4">
                <Badge variant={statusVariant(payment.status)} className="rounded-md">
                  {payment.status}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
