import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { guardians, students } from "@/lib/schema";
import { StudentIdCardView } from "@/components/admin/id-card-view";

export const metadata = {
  title: "ID Card — Majhi Console",
};

export default async function StudentIdCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();

  const rows = await db
    .select({
      id: students.id,
      studentCode: students.studentCode,
      fullName: students.fullName,
      classLevel: students.classLevel,
      streamOrSubjects: students.streamOrSubjects,
      status: students.status,
      sessionYear: students.sessionYear,
      admissionDate: students.admissionDate,
      photoUrl: students.photoUrl,
      guardianPhone: guardians.phone,
    })
    .from(students)
    .leftJoin(guardians, eq(guardians.studentId, students.id))
    .where(eq(students.id, numericId))
    .limit(1);

  const student = rows[0];
  if (!student) notFound();

  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:4000";
  const protocol = headerList.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const verifyUrl = `${protocol}://${host}/verify?code=${encodeURIComponent(student.studentCode)}`;

  return <StudentIdCardView student={student} verifyUrl={verifyUrl} />;
}
