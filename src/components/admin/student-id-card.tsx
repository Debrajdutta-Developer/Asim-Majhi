"use client";

import QRCode from "react-qr-code";
import { Crest } from "@/components/brand/crest";
import { ACADEMY } from "@/lib/academy";
import { formatDate, initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export type CardData = {
  studentCode: string;
  fullName: string;
  classLevel: string;
  streamOrSubjects: string;
  status: string;
  sessionYear: string;
  admissionDate: string;
  photoUrl: string | null;
  guardianPhone: string | null;
};

export function StudentIdCard({
  student,
  verifyUrl,
  className,
}: {
  student: CardData;
  verifyUrl: string;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "print-surface w-full max-w-[820px] overflow-hidden rounded-2xl border border-primary/30 bg-[#14130f] text-[#f2ece0] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b border-primary/25 px-7 py-5">
        <div className="flex items-center gap-3.5">
          <Crest className="size-11 text-[#d9b978]" />
          <div>
            <p className="font-display text-lg leading-tight tracking-[0.06em]">
              MAJHI INSTITUTION
            </p>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#b3a68d]">
              Humanities &amp; Letters · Kotulpur
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#b3a68d]">
            Student pass
          </p>
          <p className="font-display text-sm tracking-[0.2em] text-[#d9b978]">
            {student.sessionYear}
          </p>
        </div>
      </div>

      <div className="grid gap-7 px-7 py-7 sm:grid-cols-[132px_1fr]">
        <div>
          <div className="aspect-[3/4] w-full overflow-hidden rounded-lg border border-primary/30 bg-[#1e1c16]">
            {student.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={student.photoUrl}
                alt={`Portrait of ${student.fullName}`}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center font-display text-4xl tracking-[0.12em] text-[#d9b978]">
                {initials(student.fullName)}
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center justify-center rounded-md border border-primary/25 bg-[#1a1814] px-2 py-2.5">
            <QRCode
              value={verifyUrl}
              size={92}
              bgColor="#f2ece0"
              fgColor="#14130f"
              level="M"
            />
          </div>
          <p className="mt-1.5 text-center text-[9px] uppercase tracking-[0.18em] text-[#8f8571]">
            Scan to verify
          </p>
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#b3a68d]">
            {student.classLevel}
          </p>
          <h2 className="mt-1.5 font-display text-3xl leading-tight text-[#f7f2e8]">
            {student.fullName}
          </h2>
          <p className="mt-1 font-mono text-xs tracking-[0.16em] text-[#d9b978]">
            {student.studentCode}
          </p>

          <dl className="mt-5 grid gap-x-7 gap-y-3 border-t border-primary/20 pt-5 text-sm sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-[9px] uppercase tracking-[0.22em] text-[#8f8571]">
                Arts subjects
              </dt>
              <dd className="mt-0.5 leading-snug text-[#e8e0d1]">
                {student.streamOrSubjects}
              </dd>
            </div>
            <div>
              <dt className="text-[9px] uppercase tracking-[0.22em] text-[#8f8571]">
                Lead mentor
              </dt>
              <dd className="mt-0.5 text-[#e8e0d1]">{ACADEMY.mentor.name}</dd>
            </div>
            <div>
              <dt className="text-[9px] uppercase tracking-[0.22em] text-[#8f8571]">
                Emergency contact
              </dt>
              <dd className="mt-0.5 tabular-nums text-[#e8e0d1]">
                {student.guardianPhone ?? "Held by the Academy"}
              </dd>
            </div>
            <div>
              <dt className="text-[9px] uppercase tracking-[0.22em] text-[#8f8571]">
                Admitted
              </dt>
              <dd className="mt-0.5 tabular-nums text-[#e8e0d1]">
                {formatDate(student.admissionDate)}
              </dd>
            </div>
            <div>
              <dt className="text-[9px] uppercase tracking-[0.22em] text-[#8f8571]">
                Valid through
              </dt>
              <dd className="mt-0.5 tabular-nums text-[#e8e0d1]">
                Session {student.sessionYear}
              </dd>
            </div>
          </dl>

          <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
            <div>
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#8f8571]">
                Enrolment status
              </p>
              <p className="mt-1 font-display text-lg text-[#d9b978]">{student.status}</p>
            </div>
            <p className="max-w-[220px] text-right text-[9px] leading-relaxed text-[#8f8571]">
              This pass certifies enrolment only. Fee and guardian records are held
              privately by the Academy. Issued by {ACADEMY.shortName}.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-primary/25 px-7 py-3.5">
        <p className="text-[9px] uppercase tracking-[0.24em] text-[#8f8571]">
          {ACADEMY.location}
        </p>
        <p className="text-[9px] uppercase tracking-[0.24em] text-[#8f8571]">
          Mob {ACADEMY.contactPhone}
        </p>
      </div>
    </article>
  );
}
