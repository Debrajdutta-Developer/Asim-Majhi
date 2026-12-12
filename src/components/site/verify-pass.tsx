"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ShieldCheck, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ACADEMY } from "@/lib/academy";
import { formatDate } from "@/lib/format";

type Pass = {
  studentCode: string;
  fullName: string;
  classLevel: string;
  streamOrSubjects: string;
  status: string;
  sessionYear: string;
  admissionDate: string;
  photoUrl: string | null;
  mentorName: string;
  academy: string;
};

export function VerifyPass({ initialCode = "" }: { initialCode?: string }) {
  const [code, setCode] = useState(initialCode);
  const [pass, setPass] = useState<Pass | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const autoVerified = useRef(false);

  const runVerification = useCallback(async (value: string) => {
    setError(null);
    setPass(null);

    if (value.trim().length < 3) {
      setError("Enter the student code printed on the ID card.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentCode: value.trim() }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Verification failed");
      }
      setPass(payload.pass);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoVerified.current || !initialCode) return;
    autoVerified.current = true;
    void runVerification(initialCode);
  }, [initialCode, runVerification]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    await runVerification(code);
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="studentCode">Student code</Label>
          <Input
            id="studentCode"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="MI-26-0001"
            autoComplete="off"
            className="uppercase"
            aria-invalid={!!error}
          />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? "Verifying pass…" : "Verify pass"}
        </Button>
      </form>

      {error && (
        <p
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-foreground"
        >
          <ShieldX className="mt-0.5 size-4 shrink-0 text-destructive" />
          {error}
        </p>
      )}

      {pass && (
        <div className="mt-8 overflow-hidden rounded-xl border border-border/70 bg-card">
          <div className="flex items-center gap-3 border-b border-border/60 px-6 py-4">
            <ShieldCheck className="size-5 text-primary" />
            <div>
              <p className="font-display text-lg text-foreground">Pass verified</p>
              <p className="text-xs text-muted-foreground">
                {pass.academy} · Session {pass.sessionYear}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-6 px-6 py-6 sm:flex-row">
            <div className="size-28 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-secondary">
              {pass.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={pass.photoUrl}
                  alt={`Portrait of ${pass.fullName}`}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center font-display text-3xl text-primary">
                  {pass.fullName
                    .split(" ")
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")}
                </div>
              )}
            </div>

            <dl className="grid flex-1 gap-x-8 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  Pupil
                </dt>
                <dd className="mt-1 font-display text-xl text-foreground">{pass.fullName}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  Student code
                </dt>
                <dd className="mt-1 text-sm tabular-nums text-foreground">
                  {pass.studentCode}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  Class
                </dt>
                <dd className="mt-1 text-sm text-foreground">{pass.classLevel}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  Status
                </dt>
                <dd className="mt-1">
                  <Badge
                    variant={pass.status === "Active" ? "default" : "secondary"}
                    className="rounded-md"
                  >
                    {pass.status}
                  </Badge>
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  Arts subjects
                </dt>
                <dd className="mt-1 text-sm text-foreground">{pass.streamOrSubjects}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  Mentor
                </dt>
                <dd className="mt-1 text-sm text-foreground">{pass.mentorName}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  Admission
                </dt>
                <dd className="mt-1 text-sm text-foreground">
                  {formatDate(pass.admissionDate)}
                </dd>
              </div>
            </dl>
          </div>

          <p className="border-t border-border/60 px-6 py-4 text-xs text-muted-foreground">
            Guardian contact details are held privately by the Academy. For any change,
            call {ACADEMY.contactPhone}.
          </p>
        </div>
      )}
    </div>
  );
}
