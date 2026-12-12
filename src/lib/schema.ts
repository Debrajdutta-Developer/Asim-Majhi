import {
  bigint,
  date,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const students = pgTable(
  "students",
  {
    id: serial("id").primaryKey(),
    studentCode: text("student_code").notNull(),
    fullName: text("full_name").notNull(),
    classLevel: text("class_level").notNull(),
    streamOrSubjects: text("stream_or_subjects").notNull(),
    admissionDate: date("admission_date").notNull(),
    monthlyFeeAmount: bigint("monthly_fee_amount", { mode: "number" }).notNull(),
    status: text("status").notNull().default("Active"),
    photoUrl: text("photo_url"),
    sessionYear: text("session_year").notNull().default("2026-27"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("students_student_code_unique").on(table.studentCode)],
);

export const guardians = pgTable("guardians", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id")
    .notNull()
    .references(() => students.id, { onDelete: "cascade" }),
  primaryGuardianName: text("primary_guardian_name").notNull(),
  relation: text("relation").notNull(),
  phone: text("phone").notNull(),
  alternatePhone: text("alternate_phone"),
  email: text("email"),
  residentialAddress: text("residential_address").notNull(),
  occupationOrNotes: text("occupation_or_notes"),
});

export const feePayments = pgTable(
  "fee_payments",
  {
    id: serial("id").primaryKey(),
    studentId: integer("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    billingMonth: integer("billing_month").notNull(),
    billingYear: integer("billing_year").notNull(),
    amountDue: bigint("amount_due", { mode: "number" }).notNull(),
    amountPaid: bigint("amount_paid", { mode: "number" }).notNull().default(0),
    paymentDate: date("payment_date"),
    paymentMode: text("payment_mode"),
    receiptNumber: text("receipt_number"),
    status: text("status").notNull().default("Pending"),
    remarks: text("remarks"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("fee_payments_student_period_unique").on(
      table.studentId,
      table.billingYear,
      table.billingMonth,
    ),
  ],
);

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("admin"),
  designation: text("designation"),
  phone: text("phone"),
  isActive: integer("is_active").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const admissionInquiries = pgTable("admission_inquiries", {
  id: serial("id").primaryKey(),
  parentName: text("parent_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  studentName: text("student_name"),
  desiredClass: text("desired_class"),
  message: text("message"),
  status: text("status").notNull().default("New"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const studentsRelations = relations(students, ({ many }) => ({
  guardians: many(guardians),
  feePayments: many(feePayments),
}));

export const guardiansRelations = relations(guardians, ({ one }) => ({
  student: one(students, {
    fields: [guardians.studentId],
    references: [students.id],
  }),
}));

export const feePaymentsRelations = relations(feePayments, ({ one }) => ({
  student: one(students, {
    fields: [feePayments.studentId],
    references: [students.id],
  }),
}));

export type Student = typeof students.$inferSelect;
export type NewStudent = typeof students.$inferInsert;
export type Guardian = typeof guardians.$inferSelect;
export type NewGuardian = typeof guardians.$inferInsert;
export type FeePayment = typeof feePayments.$inferSelect;
export type NewFeePayment = typeof feePayments.$inferInsert;
export type AdminUser = typeof adminUsers.$inferSelect;
export type AdmissionInquiry = typeof admissionInquiries.$inferSelect;
