"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, RefreshCw, Search } from "lucide-react";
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
import { SectionHeading } from "@/components/admin/primitives";
import {
  PaymentEditorDialog,
  statusVariant,
  type PaymentRow,
} from "@/components/admin/payment-history";
import { apiFetch } from "@/lib/api-client";
import { CLASS_LEVELS, PAYMENT_MODES, PAYMENT_STATUSES } from "@/lib/academy";
import { paymentFormSchema, type PaymentFormValues } from "@/lib/validation";
import { formatDate, formatINR, formatMonth } from "@/lib/format";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type StudentOption = {
  id: number;
  fullName: string;
  studentCode: string;
  classLevel: string;
  monthlyFeeAmount: number;
};

export function LedgerView() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);

  const studentsQuery = useQuery({
    queryKey: ["students", "options"],
    queryFn: () => apiFetch<{ students: StudentOption[] }>("/api/students"),
  });

  const paymentsQuery = useQuery({
    queryKey: ["payments"],
    queryFn: () => apiFetch<{ payments: PaymentRow[] }>("/api/fee-payments"),
  });

  const payments = paymentsQuery.data?.payments ?? [];
  const students = studentsQuery.data?.students ?? [];

  const filtered = payments.filter((payment) => {
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      payment.studentName.toLowerCase().includes(term) ||
      payment.studentCode.toLowerCase().includes(term) ||
      (payment.receiptNumber ?? "").toLowerCase().includes(term);
    const matchesClass =
      classFilter === "all" || payment.classLevel === classFilter;
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter;
    return matchesSearch && matchesClass && matchesStatus;
  });

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      studentId: "",
      billingMonth: String(new Date().getMonth() + 1),
      billingYear: String(new Date().getFullYear()),
      amountDue: "",
      amountPaid: "0",
      paymentDate: new Date().toISOString().slice(0, 10),
      paymentMode: "",
      receiptNumber: "",
      status: "Paid",
      remarks: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: PaymentFormValues) =>
      apiFetch("/api/fee-payments", {
        method: "POST",
        body: JSON.stringify({
          studentId: Number(values.studentId),
          billingMonth: Number(values.billingMonth),
          billingYear: Number(values.billingYear),
          amountDue: Number(values.amountDue || 0),
          amountPaid: Number(values.amountPaid || 0),
          paymentDate: values.paymentDate,
          paymentMode: values.paymentMode,
          receiptNumber: values.receiptNumber,
          status: values.status,
          remarks: values.remarks,
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["payments"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Payment recorded");
      form.reset();
      setDialogOpen(false);
    },
    onError: (error: Error) => {
      toast.error("Could not record the payment", { description: error.message });
    },
  });

  const errors = form.formState.errors;

  return (
    <div className="space-y-7">
      <SectionHeading
        title="Monthly Fee Ledger"
        description="Every billed month, amount settled and receipt issued — per pupil and per period."
        action={
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus />
                Record payment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">Record a payment</DialogTitle>
                <DialogDescription>
                  Billed dues default to the pupil&apos;s monthly fee.
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={form.handleSubmit((values) => createMutation.mutate(values))}
                className="space-y-4"
                noValidate
              >
                <div className="space-y-2">
                  <Label htmlFor="studentId">Student</Label>
                  <Select
                    value={form.watch("studentId") || undefined}
                    onValueChange={(value) => {
                      form.setValue("studentId", value);
                      const student = students.find((s) => String(s.id) === value);
                      if (student) {
                        form.setValue("amountDue", String(student.monthlyFeeAmount));
                      }
                    }}
                  >
                    <SelectTrigger id="studentId" className="w-full">
                      <SelectValue placeholder="Select a pupil" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem key={student.id} value={String(student.id)}>
                          {student.fullName} — {student.classLevel}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.studentId && (
                    <p className="text-xs text-destructive">{errors.studentId.message}</p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="billingMonth">Billing month</Label>
                    <Select
                      value={form.watch("billingMonth")}
                      onValueChange={(value) => form.setValue("billingMonth", value)}
                    >
                      <SelectTrigger id="billingMonth" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {MONTHS.map((name, index) => (
                          <SelectItem key={name} value={String(index + 1)}>
                            {name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="billingYear">Billing year</Label>
                    <Input
                      id="billingYear"
                      type="number"
                      inputMode="numeric"
                      {...form.register("billingYear")}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="amountDueForm">Amount due (₹)</Label>
                    <Input
                      id="amountDueForm"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      aria-invalid={!!errors.amountDue}
                      {...form.register("amountDue")}
                    />
                    {errors.amountDue && (
                      <p className="text-xs text-destructive">{errors.amountDue.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amountPaidForm">Amount paid (₹)</Label>
                    <Input
                      id="amountPaidForm"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      aria-invalid={!!errors.amountPaid}
                      {...form.register("amountPaid")}
                    />
                    {errors.amountPaid && (
                      <p className="text-xs text-destructive">{errors.amountPaid.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="statusForm">Status</Label>
                    <Select
                      value={form.watch("status")}
                      onValueChange={(value) =>
                        form.setValue(
                          "status",
                          value as PaymentFormValues["status"],
                        )
                      }
                    >
                      <SelectTrigger id="statusForm" className="w-full">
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
                    <Label htmlFor="modeForm">Payment mode</Label>
                    <Select
                      value={form.watch("paymentMode") || undefined}
                      onValueChange={(value) =>
                        form.setValue(
                          "paymentMode",
                          value as PaymentFormValues["paymentMode"],
                        )
                      }
                    >
                      <SelectTrigger id="modeForm" className="w-full">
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
                    <Label htmlFor="dateForm">Payment date</Label>
                    <Input
                      id="dateForm"
                      type="date"
                      {...form.register("paymentDate")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="receiptForm">Receipt number</Label>
                    <Input
                      id="receiptForm"
                      placeholder="MI-26-0001"
                      {...form.register("receiptNumber")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="remarksForm">Remarks (optional)</Label>
                  <Input id="remarksForm" {...form.register("remarks")} />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? "Recording…" : "Record payment"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search pupil, code or receipt"
            className="pl-9"
            aria-label="Search ledger"
          />
        </div>

        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-[140px]" aria-label="Filter by class">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All classes</SelectItem>
            {CLASS_LEVELS.map((level) => (
              <SelectItem key={level} value={level}>
                {level}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {PAYMENT_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="icon"
          onClick={() => paymentsQuery.refetch()}
          disabled={paymentsQuery.isFetching}
          aria-label="Refresh ledger"
        >
          <RefreshCw className={paymentsQuery.isFetching ? "animate-spin" : ""} />
        </Button>
      </div>

      {paymentsQuery.isError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm"
        >
          {paymentsQuery.error instanceof Error
            ? paymentsQuery.error.message
            : "The ledger could not be loaded."}
        </p>
      )}

      {paymentsQuery.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-14 animate-pulse rounded-lg bg-muted/50" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 bg-card/40 p-10 text-center">
          <p className="font-display text-xl text-foreground">No ledger entries match</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Change the filters, or record a payment to open a new billing month.
          </p>
          <Button className="mt-6" onClick={() => setDialogOpen(true)}>
            <Plus />
            Record payment
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/70">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-card/60 text-left text-xs uppercase tracking-[0.14em] text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5 font-medium">Student</th>
                <th className="px-5 py-3.5 font-medium">Period</th>
                <th className="px-5 py-3.5 text-right font-medium">Due</th>
                <th className="px-5 py-3.5 text-right font-medium">Paid</th>
                <th className="px-5 py-3.5 font-medium">Mode</th>
                <th className="px-5 py-3.5 font-medium">Date</th>
                <th className="px-5 py-3.5 font-medium">Receipt</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 text-right font-medium">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.map((payment) => (
                <tr key={payment.id} className="transition-colors hover:bg-card/40">
                  <td className="px-5 py-4">
                    <p className="text-foreground">{payment.studentName}</p>
                    <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                      {payment.studentCode} · {payment.classLevel}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground">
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
                  <td className="px-5 py-4 text-right">
                    <PaymentEditorDialog
                      payment={payment}
                      trigger={
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
