"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SectionHeading, StatCard } from "@/components/admin/primitives";
import {
  ClassBreakdownChart,
  ModeBreakdownChart,
  RevenueTrend,
} from "@/components/admin/charts";
import { apiFetch } from "@/lib/api-client";
import { formatINR } from "@/lib/format";
import type { DashboardData } from "@/lib/dashboard";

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

export function DashboardView() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const query = useQuery({
    queryKey: ["dashboard", year, month],
    queryFn: () =>
      apiFetch<DashboardData>(`/api/dashboard?year=${year}&month=${month}`),
  });

  const summary = query.data?.summary;
  const years = [now.getFullYear() - 2, now.getFullYear() - 1, now.getFullYear()];

  return (
    <div className="space-y-8">
      <SectionHeading
        title="Revenue & Financial Dashboard"
        description={`Collection position for ${MONTHS[month - 1]} ${year}, drawn live from the fee ledger.`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={String(month)} onValueChange={(v) => setMonth(Number(v))}>
              <SelectTrigger className="w-[150px]" aria-label="Billing month">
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
            <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
              <SelectTrigger className="w-[110px]" aria-label="Billing year">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              onClick={() => query.refetch()}
              disabled={query.isFetching}
              aria-label="Refresh dashboard"
            >
              <RefreshCw className={query.isFetching ? "animate-spin" : ""} />
            </Button>
          </div>
        }
      />

      {query.isError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm"
        >
          {query.error instanceof Error
            ? query.error.message
            : "The dashboard could not be loaded."}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Collected this month"
          value={summary ? formatINR(summary.totalCollected) : "—"}
          hint={summary ? `Billed ${formatINR(summary.totalDue)}` : undefined}
          loading={query.isLoading}
          tone="positive"
        />
        <StatCard
          label="Pending & dues"
          value={summary ? formatINR(summary.pendingAmount) : "—"}
          hint={
            summary
              ? `${summary.pendingEntries} ledger ${summary.pendingEntries === 1 ? "entry" : "entries"} unsettled`
              : undefined
          }
          loading={query.isLoading}
          tone={summary && summary.pendingAmount > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Collection rate"
          value={summary ? `${summary.collectionRate}%` : "—"}
          hint={
            summary?.momChange != null ? (
              <span
                className={
                  summary.momChange >= 0
                    ? "inline-flex items-center gap-1 text-primary"
                    : "inline-flex items-center gap-1 text-destructive"
                }
              >
                {summary.momChange >= 0 ? (
                  <TrendingUp className="size-3" />
                ) : (
                  <TrendingDown className="size-3" />
                )}
                {summary.momChange >= 0 ? "+" : ""}
                {summary.momChange}% vs last month
              </span>
            ) : (
              "No prior month to compare"
            )
          }
          loading={query.isLoading}
        />
        <StatCard
          label="Enrolled pupils"
          value={summary ? String(summary.studentCount) : "—"}
          hint={
            summary
              ? `${summary.activeStudents} active · ${summary.studentCount - summary.activeStudents} inactive`
              : undefined
          }
          loading={query.isLoading}
        />
      </div>

      <div className="rounded-xl border border-border/70 bg-card/50 p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl text-foreground">Month-over-month trend</h2>
          <p className="text-xs text-muted-foreground">
            Billed against collected, last six months
          </p>
        </div>
        {query.isLoading ? (
          <div className="h-72 animate-pulse rounded-lg bg-muted/60" />
        ) : (
          <RevenueTrend data={query.data?.trend ?? []} />
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border/70 bg-card/50 p-5">
          <h2 className="mb-4 font-display text-xl text-foreground">
            Collection by class
          </h2>
          {query.isLoading ? (
            <div className="h-72 animate-pulse rounded-lg bg-muted/60" />
          ) : (
            <ClassBreakdownChart data={query.data?.classBreakdown ?? []} />
          )}
        </div>

        <div className="rounded-xl border border-border/70 bg-card/50 p-5">
          <h2 className="mb-4 font-display text-xl text-foreground">
            Breakdown by payment mode
          </h2>
          {query.isLoading ? (
            <div className="h-72 animate-pulse rounded-lg bg-muted/60" />
          ) : (
            <ModeBreakdownChart data={query.data?.modeBreakdown ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}
