"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CLASS_LEVELS, STUDENT_STATUSES } from "@/lib/academy";
import { studentFormWithGuardianSchema } from "@/lib/validation";
import { apiFetch } from "@/lib/api-client";

type Values = ReturnType<typeof studentFormWithGuardianSchema.parse>;

export function StudentCreateForm({ onDone }: { onDone?: () => void }) {
  const queryClient = useQueryClient();
  const [guardianOpen, setGuardianOpen] = useState(false);

  const form = useForm<Values>({
    resolver: zodResolver(studentFormWithGuardianSchema),
    defaultValues: {
      fullName: "",
      classLevel: "Class V",
      streamOrSubjects: "",
      admissionDate: new Date().toISOString().slice(0, 10),
      monthlyFeeAmount: "4000",
      status: "Active",
      photoUrl: "",
      sessionYear: "2026-27",
      guardian: {
        primaryGuardianName: "",
        relation: "Father",
        phone: "",
        alternatePhone: "",
        email: "",
        residentialAddress: "",
        occupationOrNotes: "",
      },
    },
  });

  const mutation = useMutation({
    mutationFn: (values: Values) =>
      apiFetch("/api/students", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          monthlyFeeAmount: Number(values.monthlyFeeAmount),
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["students"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Student enrolled", {
        description: "The pass and fee ledger are ready for this pupil.",
      });
      form.reset();
      setGuardianOpen(false);
      onDone?.();
    },
    onError: (error: Error) => {
      toast.error("Could not save the student", {
        description: error.message,
      });
    },
  });

  const errors = form.formState.errors;
  const guardianErrors = errors.guardian;

  return (
    <form
      onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      className="space-y-6"
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fullName">Student name</Label>
          <Input
            id="fullName"
            placeholder="Full name"
            aria-invalid={!!errors.fullName}
            {...form.register("fullName")}
          />
          {errors.fullName && (
            <p className="text-xs text-destructive">{errors.fullName.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="classLevel">Class</Label>
          <Select
            value={form.watch("classLevel")}
            onValueChange={(value) =>
              form.setValue("classLevel", value as Values["classLevel"], {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger id="classLevel" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CLASS_LEVELS.map((level) => (
                <SelectItem key={level} value={level}>
                  {level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="streamOrSubjects">Stream &amp; subjects</Label>
        <Input
          id="streamOrSubjects"
          placeholder="Humanities — Bengali, History, Political Science"
          aria-invalid={!!errors.streamOrSubjects}
          {...form.register("streamOrSubjects")}
        />
        {errors.streamOrSubjects && (
          <p className="text-xs text-destructive">{errors.streamOrSubjects.message}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="admissionDate">Admission date</Label>
          <Input
            id="admissionDate"
            type="date"
            aria-invalid={!!errors.admissionDate}
            {...form.register("admissionDate")}
          />
          {errors.admissionDate && (
            <p className="text-xs text-destructive">{errors.admissionDate.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="monthlyFeeAmount">Monthly fee (₹)</Label>
          <Input
            id="monthlyFeeAmount"
            type="number"
            inputMode="numeric"
            min={0}
            step={100}
            aria-invalid={!!errors.monthlyFeeAmount}
            {...form.register("monthlyFeeAmount")}
          />
          {errors.monthlyFeeAmount && (
            <p className="text-xs text-destructive">
              {errors.monthlyFeeAmount.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={form.watch("status")}
            onValueChange={(value) =>
              form.setValue("status", value as Values["status"], { shouldValidate: true })
            }
          >
            <SelectTrigger id="status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STUDENT_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="sessionYear">Session</Label>
          <Input id="sessionYear" placeholder="2026-27" {...form.register("sessionYear")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="photoUrl">Photo URL (optional)</Label>
          <Input
            id="photoUrl"
            type="url"
            inputMode="url"
            placeholder="https://…"
            aria-invalid={!!errors.photoUrl}
            {...form.register("photoUrl")}
          />
          {errors.photoUrl && (
            <p className="text-xs text-destructive">{errors.photoUrl.message}</p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-border/70 bg-card/60 p-5">
        <button
          type="button"
          onClick={() => setGuardianOpen((value) => !value)}
          className="flex w-full items-center justify-between text-left"
          aria-expanded={guardianOpen}
        >
          <span>
            <span className="block font-display text-lg text-foreground">
              Guardian details
            </span>
            <span className="text-xs text-muted-foreground">
              Required before enrolment is recorded
            </span>
          </span>
          <span className="text-sm text-primary">
            {guardianOpen ? "Hide" : "Add guardian"}
          </span>
        </button>

        {guardianOpen && (
          <div className="mt-5 space-y-5 border-t border-border/60 pt-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="primaryGuardianName">Guardian name</Label>
                <Input
                  id="primaryGuardianName"
                  placeholder="Full name"
                  aria-invalid={!!guardianErrors?.primaryGuardianName}
                  {...form.register("guardian.primaryGuardianName")}
                />
                {guardianErrors?.primaryGuardianName && (
                  <p className="text-xs text-destructive">
                    {guardianErrors.primaryGuardianName.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="relation">Relationship</Label>
                <Input
                  id="relation"
                  placeholder="Father, Mother, Guardian…"
                  aria-invalid={!!guardianErrors?.relation}
                  {...form.register("guardian.relation")}
                />
                {guardianErrors?.relation && (
                  <p className="text-xs text-destructive">
                    {guardianErrors.relation.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="guardianPhone">Phone</Label>
                <Input
                  id="guardianPhone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="10-digit mobile"
                  aria-invalid={!!guardianErrors?.phone}
                  {...form.register("guardian.phone")}
                />
                {guardianErrors?.phone && (
                  <p className="text-xs text-destructive">{guardianErrors.phone.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="guardianAlternatePhone">Alternate phone (optional)</Label>
                <Input
                  id="guardianAlternatePhone"
                  type="tel"
                  inputMode="tel"
                  placeholder="10-digit mobile"
                  aria-invalid={!!guardianErrors?.alternatePhone}
                  {...form.register("guardian.alternatePhone")}
                />
                {guardianErrors?.alternatePhone && (
                  <p className="text-xs text-destructive">
                    {guardianErrors.alternatePhone.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="guardianEmail">Email (optional)</Label>
              <Input
                id="guardianEmail"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="name@example.com"
                aria-invalid={!!guardianErrors?.email}
                {...form.register("guardian.email")}
              />
              {guardianErrors?.email && (
                <p className="text-xs text-destructive">{guardianErrors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="residentialAddress">Residential address</Label>
              <Textarea
                id="residentialAddress"
                rows={2}
                placeholder="Street, locality, district, state, PIN"
                aria-invalid={!!guardianErrors?.residentialAddress}
                {...form.register("guardian.residentialAddress")}
              />
              {guardianErrors?.residentialAddress && (
                <p className="text-xs text-destructive">
                  {guardianErrors.residentialAddress.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="occupationOrNotes">Occupation or notes (optional)</Label>
              <Textarea
                id="occupationOrNotes"
                rows={2}
                placeholder="Occupation, medical notes, prior schooling…"
                {...form.register("guardian.occupationOrNotes")}
              />
            </div>
          </div>
        )}
      </div>

      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Saving enrolment…" : "Enrol student"}
      </Button>
    </form>
  );
}
