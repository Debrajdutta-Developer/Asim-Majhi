"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StudentIdCard, type CardData } from "@/components/admin/student-id-card";

export function StudentIdCardView({
  student,
  verifyUrl,
}: {
  student: CardData;
  verifyUrl: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "#14130f",
      });
      const link = document.createElement("a");
      link.download = `${student.studentCode}-id-card.png`;
      link.href = dataUrl;
      link.click();
      toast.success("ID card downloaded", {
        description: `${student.studentCode}-id-card.png`,
      });
    } catch {
      toast.error("Could not export the card", {
        description: "Use Print ID card to save it as a PDF instead.",
      });
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-7">
      <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2">
            <Link href="/admin/id-cards">
              <ArrowLeft />
              All ID cards
            </Link>
          </Button>
          <h1 className="font-display text-2xl text-foreground sm:text-3xl">
            Digital ID Card — {student.fullName}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {student.studentCode} · {student.classLevel} · Session {student.sessionYear}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={handleDownload} disabled={downloading}>
            <Download />
            {downloading ? "Exporting…" : "Download card"}
          </Button>
          <Button onClick={() => window.print()}>
            <Printer />
            Print ID card
          </Button>
        </div>
      </div>

      <div className="flex justify-center">
        <div ref={cardRef} className="w-full max-w-[820px]">
          <StudentIdCard student={student} verifyUrl={verifyUrl} />
        </div>
      </div>

      <p className="no-print text-center text-xs text-muted-foreground">
        Print on a 100 × 70 mm ID card, or A4 for a full-size reference copy. The QR code
        opens the public pass verification page.
      </p>
    </div>
  );
}
