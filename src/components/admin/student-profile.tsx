"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CreditCard, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeading } from "@/components/admin/primitives";
import { GuardianEditForm, StudentEditForm } from "@/components/admin/student-forms";
import { PaymentHistoryTable } from "@/components/admin/payment-history";
import { apiFetch } from "@/lib/api-client";
import { formatDate, formatINR, formatMonth } from "@/lib/format";

type StudentDetail = {
  student: {
    id: number;
    studentCode: string;
    fullName: string;
    classLevel: string;
    streamOrSubjects: string;
    admissionDate: string;
    monthlyFeeAmount: number;
    status: string;
    photoUrl: string | null;
    sessionYear: string;
  };
  guardian: {
    primaryGuardianName: string;
    relation: string;
    phone: string;
    alternatePhone: string | null;
    email: string | null;
    residentialAddress: string;
    occupationOrNotes: string | null;
  } | null;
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
};

export function StudentProfile({ id }: { id: number }) {
  const [tab, setTab] = useState("overview");

  const query = useQuery({
    queryKey: ["student", id],
    queryFn: () => apiFetch<StudentDetail>(`/api/students/${id}`),
  });

  if (query.isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded bg-muted/60" />
        <div className="h-64 animate-pulse rounded-xl bg-muted/40" />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-6">
        <p className="font-display text-xl text-foreground">Student not found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {query.error instanceof Error
            ? query.error.message
            : "This record could not be loaded."}
        </p>
        <Button asChild variant="outline" className="mt-5">
          <Link href="/admin/students">
            <ArrowLeft />
            Back to students
          </Link>
        </Button>
      </div>
    );
  }

  const { student, guardian, payments } = query.data;
  const totalPaid = payments.reduce((acc, p) => acc + Number(p.amountPaid), 0);
  const totalDue = payments.reduce((acc, p) => acc + Number(p.amountDue), 0);

  return (
    <div className="space-y-7">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
          <Link href="/admin/students">
            <ArrowLeft />
            All students
          </Link>
        </Button>
        <SectionHeading
          title={student.fullName}
          description={`${student.studentCode} · ${student.classLevel} · Session ${student.sessionYear}`}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => query.refetch()}
                disabled={query.isFetching}
                aria-label="Refresh student record"
              >
                <RefreshCw className={query.isFetching ? "animate-spin" : ""} />
              </Button>
              <Button asChild>
                <Link href={`/admin/id-cards/${student.id}`}>
                  <CreditCard />
                  ID card
                </Link>
              </Button>
            </div>
          }
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border/70 bg-card/60 p-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Status
          </p>
          <p className="mt-2">
            <Badge
              variant={student.status === "Active" ? "default" : "secondary"}
              className="rounded-md"
            >
              {student.status}
            </Badge>
          </p>
        </div>
        <div className="rounded-xl border border-border/70 bg-card/60 p-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Collected to date
          </p>
          <p className="mt-2 font-display text-2xl tabular-nums text-foreground">
            {formatINR(totalPaid)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Billed {formatINR(totalDue)} across {payments.length} entries
          </p>
        </div>
        <div className="rounded-xl border border-border/70 bg-card/60 p-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Monthly fee
          </p>
          <p className="mt-2 font-display text-2xl tabular-nums text-foreground">
            {formatINR(student.monthlyFeeAmount)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Admitted {formatDate(student.admissionDate)}
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="overview">Student record</TabsTrigger>
          <TabsTrigger value="guardian">Guardian</TabsTrigger>
          <TabsTrigger value="payments">Payment history</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="rounded-xl border border-border/70 bg-card/40 p-6">
            <StudentEditForm student={student} />
          </div>
        </TabsContent>

        <TabsContent value="guardian" className="mt-6">
          <div className="rounded-xl border border-border/70 bg-card/40 p-6">
            <GuardianEditForm studentId={student.id} guardian={guardian} />
          </div>
        </TabsContent>

        <TabsContent value="payments" className="mt-6">
          <PaymentHistoryTable payments={payments} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
