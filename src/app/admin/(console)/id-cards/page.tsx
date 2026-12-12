import Link from "next/link";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/admin/primitives";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";
import { guardians, students } from "@/lib/schema";
import { initials } from "@/lib/format";

export const metadata = {
  title: "ID Cards — Majhi Console",
};

export default async function IdCardsPage() {
  const rows = await db
    .select({
      id: students.id,
      studentCode: students.studentCode,
      fullName: students.fullName,
      classLevel: students.classLevel,
      status: students.status,
      photoUrl: students.photoUrl,
      guardianPhone: guardians.phone,
    })
    .from(students)
    .leftJoin(guardians, eq(guardians.studentId, students.id))
    .orderBy(students.fullName);

  return (
    <div className="space-y-7">
      <SectionHeading
        title="Student ID Cards"
        description="Executive pass generator — open any pupil to view, print or export their card."
      />

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 bg-card/40 p-10 text-center">
          <p className="font-display text-xl text-foreground">No students yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Enrol a pupil first, then return here to issue their ID card.
          </p>
          <Button asChild className="mt-6">
            <Link href="/admin/students">Go to students</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((student) => (
            <Link
              key={student.id}
              href={`/admin/id-cards/${student.id}`}
              className="group rounded-xl border border-border/70 bg-card/50 p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-start gap-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-secondary">
                  {student.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={student.photoUrl}
                      alt={`Portrait of ${student.fullName}`}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center font-display text-lg text-primary">
                      {initials(student.fullName)}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg text-foreground group-hover:text-primary">
                    {student.fullName}
                  </p>
                  <p className="mt-0.5 font-mono text-xs tracking-[0.12em] text-muted-foreground">
                    {student.studentCode}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {student.classLevel}
                  </p>
                </div>
                <CreditCard className="size-4 shrink-0 text-muted-foreground" />
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                <Badge
                  variant={student.status === "Active" ? "default" : "secondary"}
                  className="rounded-md"
                >
                  {student.status}
                </Badge>
                <span className="text-xs text-muted-foreground">View &amp; print</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
