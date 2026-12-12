"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR } from "@/lib/format";

const GOLD = "var(--gold)";
const GOLD_SOFT = "var(--gold-soft)";

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "0.5rem",
  fontSize: "12px",
  color: "var(--popover-foreground)",
};

export function RevenueTrend({
  data,
}: {
  data: { label: string; collected: number; due: number }[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="collectedFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={GOLD} stopOpacity={0.35} />
              <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="label"
            stroke="var(--muted-foreground)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => `₹${Math.round(value / 1000)}k`}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => formatINR(Number(value ?? 0))}
            labelStyle={{ color: "var(--popover-foreground)" }}
          />
          <Area
            type="monotone"
            dataKey="due"
            name="Billed"
            stroke="var(--muted-foreground)"
            strokeWidth={1}
            strokeDasharray="4 4"
            fill="transparent"
          />
          <Area
            type="monotone"
            dataKey="collected"
            name="Collected"
            stroke={GOLD}
            strokeWidth={2}
            fill="url(#collectedFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ClassBreakdownChart({
  data,
}: {
  data: { classLevel: string; collected: number; pending: number }[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="classLevel"
            stroke="var(--muted-foreground)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => `₹${Math.round(value / 1000)}k`}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => formatINR(Number(value ?? 0))}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <Bar dataKey="collected" name="Collected" fill={GOLD} radius={[3, 3, 0, 0]} />
          <Bar dataKey="pending" name="Pending" fill="var(--chart-5)" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ModeBreakdownChart({
  data,
}: {
  data: { mode: string; amount: number }[];
}) {
  const palette = [GOLD, GOLD_SOFT, "var(--chart-3)", "var(--chart-2)", "var(--chart-5)"];

  if (!data.length) {
    return (
      <p className="flex h-72 items-center justify-center text-sm text-muted-foreground">
        No payment modes recorded for this period.
      </p>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 16, bottom: 0, left: 8 }}
        >
          <CartesianGrid stroke="var(--border)" horizontal={false} />
          <XAxis
            type="number"
            stroke="var(--muted-foreground)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => `₹${Math.round(value / 1000)}k`}
          />
          <YAxis
            type="category"
            dataKey="mode"
            stroke="var(--muted-foreground)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={96}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => formatINR(Number(value ?? 0))}
          />
          <Bar dataKey="amount" name="Collected" radius={[0, 3, 3, 0]}>
            {data.map((entry, index) => (
              <Cell key={entry.mode} fill={palette[index % palette.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
