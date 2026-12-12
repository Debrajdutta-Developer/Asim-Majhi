"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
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
import { CLASS_LEVELS } from "@/lib/academy";
import { admissionInquirySchema } from "@/lib/validation";
import { toast } from "sonner";

type InquiryValues = z.infer<typeof admissionInquirySchema>;

export function AdmissionInquiryForm() {
  const form = useForm<InquiryValues>({
    resolver: zodResolver(admissionInquirySchema),
    defaultValues: {
      parentName: "",
      phone: "",
      email: "",
      studentName: "",
      desiredClass: "" as InquiryValues["desiredClass"],
      message: "",
    },
  });

  const onSubmit = async (values: InquiryValues) => {
    try {
      const response = await fetch("/api/admission-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not send your request");
      }
      form.reset();
      toast.success("Request received", {
        description: "The mentor will contact you within one working day.",
      });
    } catch (error) {
      toast.error("Request not sent", {
        description:
          error instanceof Error ? error.message : "Check your details and try again.",
      });
    }
  };

  const errors = form.formState.errors;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="parentName">Parent or guardian name</Label>
          <Input
            id="parentName"
            autoComplete="name"
            placeholder="Full name"
            aria-invalid={!!errors.parentName}
            {...form.register("parentName")}
          />
          {errors.parentName && (
            <p className="text-xs text-destructive">{errors.parentName.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Mobile number</Label>
          <Input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="10-digit mobile"
            aria-invalid={!!errors.phone}
            {...form.register("phone")}
          />
          {errors.phone && (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email (optional)</Label>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="name@example.com"
          aria-invalid={!!errors.email}
          {...form.register("email")}
        />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="studentName">Student name (optional)</Label>
          <Input
            id="studentName"
            placeholder="Name of the prospective pupil"
            {...form.register("studentName")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="desiredClass">Class sought</Label>
          <Select
            value={(form.watch("desiredClass") as string) || undefined}
            onValueChange={(value) =>
              form.setValue("desiredClass", value as InquiryValues["desiredClass"], {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger id="desiredClass" className="w-full">
              <SelectValue placeholder="Select a class" />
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
        <Label htmlFor="message">Note for the mentor (optional)</Label>
        <Textarea
          id="message"
          rows={3}
          placeholder="Subjects of interest, schedule constraints, prior schooling…"
          {...form.register("message")}
        />
      </div>

      <Button type="submit" disabled={form.formState.isSubmitting} className="w-full sm:w-auto">
        {form.formState.isSubmitting ? "Sending request…" : "Request admission inquiry"}
      </Button>
    </form>
  );
}
