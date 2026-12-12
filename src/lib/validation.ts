import { z } from "zod";

export const classLevelEnum = z.enum([
  "Class V",
  "Class VI",
  "Class VII",
  "Class VIII",
  "Class IX",
  "Class X",
  "Class XI",
  "Class XII",
]);

export const studentStatusEnum = z.enum(["Active", "Inactive"]);
export const paymentModeEnum = z.enum(["Cash", "UPI", "Bank Transfer", "Card"]);
export const paymentStatusEnum = z.enum(["Paid", "Partial", "Pending"]);

const phoneField = z
  .string()
  .trim()
  .regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid phone number");

const optionalPhoneField = z
  .string()
  .trim()
  .refine((v) => v === "" || /^[0-9+\-\s]{10,15}$/.test(v), {
    message: "Enter a valid phone number",
  });

const optionalEmailField = z
  .string()
  .trim()
  .refine((v) => v === "" || z.email().safeParse(v).success, {
    message: "Enter a valid email address",
  });

const optionalUrlField = z
  .string()
  .trim()
  .refine((v) => v === "" || z.url().safeParse(v).success, {
    message: "Enter a valid URL",
  });

export const guardianSchema = z.object({
  primaryGuardianName: z.string().trim().min(2, "Guardian name is required"),
  relation: z.string().trim().min(2, "Relationship is required"),
  phone: phoneField,
  alternatePhone: optionalPhoneField,
  email: optionalEmailField,
  residentialAddress: z.string().trim().min(5, "Address is required"),
  occupationOrNotes: z.string().trim(),
});

export const guardianServerSchema = z.object({
  primaryGuardianName: z.string().trim().min(2, "Guardian name is required"),
  relation: z.string().trim().min(2, "Relationship is required"),
  phone: phoneField,
  alternatePhone: optionalPhoneField.optional(),
  email: optionalEmailField.optional(),
  residentialAddress: z.string().trim().min(5, "Address is required"),
  occupationOrNotes: z.string().trim().optional(),
});

export const studentCreateSchema = z.object({
  fullName: z.string().trim().min(2, "Student name is required"),
  classLevel: classLevelEnum,
  streamOrSubjects: z.string().trim().min(2, "Stream or subjects are required"),
  admissionDate: z.string().trim().min(1, "Admission date is required"),
  monthlyFeeAmount: z.coerce
    .number({ error: "Enter a numeric fee" })
    .int("Fee must be a whole number")
    .min(0, "Fee cannot be negative"),
  status: studentStatusEnum,
  photoUrl: optionalUrlField.optional(),
  sessionYear: z.string().trim().min(4).max(20),
  guardian: guardianServerSchema,
});

export const studentUpdateSchema = studentCreateSchema.omit({ guardian: true });

export const guardianUpdateSchema = guardianServerSchema;

export const paymentCreateSchema = z.object({
  studentId: z.coerce.number().int().positive(),
  billingMonth: z.coerce
    .number()
    .int()
    .min(1, "Month is required")
    .max(12, "Month is required"),
  billingYear: z.coerce
    .number()
    .int()
    .min(2000, "Enter a valid year")
    .max(2100, "Enter a valid year"),
  amountDue: z.coerce
    .number({ error: "Enter a numeric amount" })
    .int("Amount must be a whole number")
    .min(0, "Amount cannot be negative"),
  amountPaid: z.coerce
    .number({ error: "Enter a numeric amount" })
    .int("Amount must be a whole number")
    .min(0, "Amount cannot be negative"),
  paymentDate: z.string().trim().optional(),
  paymentMode: paymentModeEnum.or(z.literal("")).optional(),
  receiptNumber: z.string().trim().max(60).optional(),
  status: paymentStatusEnum,
  remarks: z.string().trim().max(500).optional(),
});

export const paymentUpdateSchema = paymentCreateSchema.omit({ studentId: true });

export const admissionInquirySchema = z.object({
  parentName: z.string().trim().min(2, "Your name is required"),
  phone: phoneField,
  email: optionalEmailField,
  studentName: z.string().trim(),
  desiredClass: classLevelEnum.or(z.literal("")),
  message: z.string().trim().max(1000),
});

export const admissionInquiryServerSchema = z.object({
  parentName: z.string().trim().min(2, "Your name is required"),
  phone: phoneField,
  email: optionalEmailField.optional(),
  studentName: z.string().trim().optional(),
  desiredClass: classLevelEnum.or(z.literal("")).optional(),
  message: z.string().trim().max(1000).optional(),
});

export const verifySchema = z.object({
  studentCode: z
    .string()
    .trim()
    .min(3, "Enter the student code printed on the ID card")
    .max(40),
});

/* Client-side form schemas: every field is a string so the browser form
   state matches the schema exactly. Numbers are converted on submit. */

const numericString = z
  .string()
  .trim()
  .refine((v) => v !== "" && /^\d+$/.test(v), "Enter a whole number")
  .refine((v) => Number(v) >= 0, "Value cannot be negative");

export const studentFormSchema = z.object({
  fullName: z.string().trim().min(2, "Student name is required"),
  classLevel: classLevelEnum,
  streamOrSubjects: z.string().trim().min(2, "Stream or subjects are required"),
  admissionDate: z.string().trim().min(1, "Admission date is required"),
  monthlyFeeAmount: numericString,
  status: studentStatusEnum,
  photoUrl: optionalUrlField,
  sessionYear: z.string().trim().min(4).max(20),
});

export const studentFormWithGuardianSchema = studentFormSchema.extend({
  guardian: guardianSchema,
});

export const paymentFormSchema = z.object({
  studentId: z.string().min(1, "Select a pupil"),
  billingMonth: numericString,
  billingYear: numericString,
  amountDue: numericString,
  amountPaid: numericString,
  paymentDate: z.string(),
  paymentMode: paymentModeEnum.or(z.literal("")),
  receiptNumber: z.string().trim(),
  status: paymentStatusEnum,
  remarks: z.string().trim(),
});

export type StudentFormValues = z.infer<typeof studentFormSchema>;
export type StudentFormWithGuardianValues = z.infer<
  typeof studentFormWithGuardianSchema
>;
export type PaymentFormValues = z.infer<typeof paymentFormSchema>;
export type GuardianFormValues = z.infer<typeof guardianSchema>;
export type AdmissionInquiryValues = z.infer<typeof admissionInquirySchema>;

export type StudentCreateInput = z.input<typeof studentCreateSchema>;
