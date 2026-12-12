"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Download, RefreshCw, Search, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SectionHeading } from "@/components/admin/primitives";
import { StudentCreateForm } from "@/components/admin/student-create-form";
import { apiFetch } from "@/lib/api-client";
import { CLASS_LEVELS, STUDENT_STATUSES } from "@/lib/academy";
import { formatINR } from "@/lib/format";

export type StudentRow = {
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
  guardianName: string | null;
  guardianPhone: string | null;
  totalDue: number;
  totalPaid: number;
  unsettledEntries: number;
};

export function StudentsView() {
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);

  const query = useQuery({
    queryKey: ["students", search, classFilter, statusFilter, paymentFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (classFilter !== "all") params.set("class", classFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (paymentFilter !== "all") params.set("paymentStatus", paymentFilter);
      return apiFetch<{ students: StudentRow[] }>(
        `/api/students?${params.toString()}`,
      );
    },
  });

  const rows = query.data?.students ?? [];

  return (
    <div className="space-y-7">
      <SectionHeading
        title="Students & Guardians"
        description="Enrolment, guardian records and monthly fee assignments for every pupil."
        action={
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus />
                Add student
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">
                  Enrol a student
                </DialogTitle>
                <DialogDescription>
                  A student code and fee ledger are created automatically.
                </DialogDescription>
              </DialogHeader>
              <StudentCreateForm onDone={() => setDialogOpen(false)} />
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
            placeholder="Search name, code or subject"
            className="pl-9"
            aria-label="Search students"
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
          <SelectTrigger className="w-[130px]" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STUDENT_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={paymentFilter} onValueChange={setPaymentFilter}>
          <SelectTrigger className="w-[150px]" aria-label="Filter by payment status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All fee positions</SelectItem>
            <SelectItem value="Paid">Fully settled</SelectItem>
            <SelectItem value="Dues">Has dues</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="icon"
          onClick={() => query.refetch()}
          disabled={query.isFetching}
          aria-label="Refresh student list"
        >
          <RefreshCw className={query.isFetching ? "animate-spin" : ""} />
        </Button>
      </div>

      {query.isError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm"
        >
          {query.error instanceof Error
            ? query.error.message
            : "The student list could not be loaded."}
        </p>
      )}

      {query.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-lg bg-muted/50" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 bg-card/40 p-10 text-center">
          <p className="font-display text-xl text-foreground">No students match</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Adjust the filters, or enrol a new pupil to open a fresh ledger.
          </p>
          <Button className="mt-6" onClick={() => setDialogOpen(true)}>
            <UserPlus />
            Add student
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/70">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-card/60 text-left text-xs uppercase tracking-[0.14em] text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5 font-medium">Student</th>
                <th className="px-5 py-3.5 font-medium">Class</th>
                <th className="px-5 py-3.5 font-medium">Guardian</th>
                <th className="px-5 py-3.5 text-right font-medium">Monthly fee</th>
                <th className="px-5 py-3.5 text-right font-medium">Outstanding</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rows.map((student) => (
                <tr key={student.id} className="transition-colors hover:bg-card/40">
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/students/${student.id}`}
                      className="font-medium text-foreground hover:text-primary"
                    >
                      {student.fullName}
                    </Link>
                    <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                      {student.studentCode}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground">
                    {student.classLevel}
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-foreground">{student.guardianName ?? "—"}</p>
                    <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                      {student.guardianPhone ?? "—"}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums text-foreground">
                    {formatINR(student.monthlyFeeAmount)}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums">
                    <span
                      className={
                        student.totalDue - student.totalPaid > 0
                          ? "text-destructive"
                          : "text-primary"
                      }
                    >
                      {formatINR(
                        Math.max(0, student.totalDue - student.totalPaid),
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      variant={student.status === "Active" ? "default" : "secondary"}
                      className="rounded-md"
                    >
                      {student.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/students/${student.id}`}>Profile</Link>
                      </Button>
                      <Button asChild variant="ghost" size="icon-sm" aria-label="View ID card">
                        <Link href={`/admin/id-cards/${student.id}`}>
                          <Download />
                        </Link>
                      </Button>
                    </div>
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
