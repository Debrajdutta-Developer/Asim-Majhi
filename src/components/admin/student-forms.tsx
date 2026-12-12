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
import {
  guardianSchema,
  studentFormSchema,
  type GuardianFormValues,
  type StudentFormValues,
} from "@/lib/validation";
import { apiFetch } from "@/lib/api-client";

export function StudentEditForm({
  student,
}: {
  student: {
    id: number;
    fullName: string;
    classLevel: string;
    streamOrSubjects: string;
    admissionDate: string;
    monthlyFeeAmount: number;
    status: string;
    photoUrl: string | null;
    sessionYear: string;
  };
}) {
  const queryClient = useQueryClient();

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      fullName: student.fullName,
      classLevel: student.classLevel as StudentFormValues["classLevel"],
      streamOrSubjects: student.streamOrSubjects,
      admissionDate: student.admissionDate,
      monthlyFeeAmount: String(student.monthlyFeeAmount),
      status: student.status as StudentFormValues["status"],
      photoUrl: student.photoUrl ?? "",
      sessionYear: student.sessionYear,
    },
  });

  const mutation = useMutation({
    mutationFn: (values: StudentFormValues) =>
      apiFetch(`/api/students/${student.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...values,
          monthlyFeeAmount: Number(values.monthlyFeeAmount),
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["student", student.id] });
      await queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student record updated");
    },
    onError: (error: Error) => {
      toast.error("Could not update the student", { description: error.message });
    },
  });

  const errors = form.formState.errors;

  return (
    <form
      onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      className="space-y-5"
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="editFullName">Student name</Label>
          <Input
            id="editFullName"
            aria-invalid={!!errors.fullName}
            {...form.register("fullName")}
          />
          {errors.fullName && (
            <p className="text-xs text-destructive">{errors.fullName.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="editClass">Class</Label>
          <Select
            value={form.watch("classLevel")}
            onValueChange={(value) =>
              form.setValue("classLevel", value as StudentFormValues["classLevel"], {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger id="editClass" className="w-full">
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
        <Label htmlFor="editSubjects">Stream &amp; subjects</Label>
        <Input
          id="editSubjects"
          aria-invalid={!!errors.streamOrSubjects}
          {...form.register("streamOrSubjects")}
        />
        {errors.streamOrSubjects && (
          <p className="text-xs text-destructive">{errors.streamOrSubjects.message}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="editAdmissionDate">Admission date</Label>
          <Input
            id="editAdmissionDate"
            type="date"
            {...form.register("admissionDate")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="editFee">Monthly fee (₹)</Label>
          <Input
            id="editFee"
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
          <Label htmlFor="editStatus">Status</Label>
          <Select
            value={form.watch("status")}
            onValueChange={(value) =>
              form.setValue("status", value as StudentFormValues["status"], {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger id="editStatus" className="w-full">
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
          <Label htmlFor="editSession">Session</Label>
          <Input id="editSession" {...form.register("sessionYear")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="editPhoto">Photo URL</Label>
          <Input
            id="editPhoto"
            type="url"
            inputMode="url"
            {...form.register("photoUrl")}
          />
        </div>
      </div>

      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Saving changes…" : "Save changes"}
      </Button>
    </form>
  );
}

export function GuardianEditForm({
  studentId,
  guardian,
}: {
  studentId: number;
  guardian: {
    primaryGuardianName: string;
    relation: string;
    phone: string;
    alternatePhone: string | null;
    email: string | null;
    residentialAddress: string;
    occupationOrNotes: string | null;
  } | null;
}) {
  const queryClient = useQueryClient();

  const form = useForm<GuardianFormValues>({
    resolver: zodResolver(guardianSchema),
    defaultValues: {
      primaryGuardianName: guardian?.primaryGuardianName ?? "",
      relation: guardian?.relation ?? "Father",
      phone: guardian?.phone ?? "",
      alternatePhone: guardian?.alternatePhone ?? "",
      email: guardian?.email ?? "",
      residentialAddress: guardian?.residentialAddress ?? "",
      occupationOrNotes: guardian?.occupationOrNotes ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: GuardianFormValues) =>
      apiFetch(`/api/students/${studentId}/guardian`, {
        method: "PUT",
        body: JSON.stringify(values),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["student", studentId] });
      toast.success("Guardian record updated");
    },
    onError: (error: Error) => {
      toast.error("Could not update the guardian", { description: error.message });
    },
  });

  const errors = form.formState.errors;

  return (
    <form
      onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      className="space-y-5"
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="guardianName">Guardian name</Label>
          <Input
            id="guardianName"
            aria-invalid={!!errors.primaryGuardianName}
            {...form.register("primaryGuardianName")}
          />
          {errors.primaryGuardianName && (
            <p className="text-xs text-destructive">
              {errors.primaryGuardianName.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="guardianRelation">Relationship</Label>
          <Input
            id="guardianRelation"
            aria-invalid={!!errors.relation}
            {...form.register("relation")}
          />
          {errors.relation && (
            <p className="text-xs text-destructive">{errors.relation.message}</p>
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
            aria-invalid={!!errors.phone}
            {...form.register("phone")}
          />
          {errors.phone && (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="guardianAlt">Alternate phone</Label>
          <Input
            id="guardianAlt"
            type="tel"
            inputMode="tel"
            {...form.register("alternatePhone")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="guardianEmail">Email</Label>
        <Input
          id="guardianEmail"
          type="email"
          inputMode="email"
          aria-invalid={!!errors.email}
          {...form.register("email")}
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="guardianAddress">Residential address</Label>
        <Textarea
          id="guardianAddress"
          rows={2}
          aria-invalid={!!errors.residentialAddress}
          {...form.register("residentialAddress")}
        />
        {errors.residentialAddress && (
          <p className="text-xs text-destructive">
            {errors.residentialAddress.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="guardianNotes">Occupation or notes</Label>
        <Textarea id="guardianNotes" rows={2} {...form.register("occupationOrNotes")} />
      </div>

      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Saving guardian…" : "Save guardian"}
      </Button>
    </form>
  );
}
