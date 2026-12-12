import { VerifyPass } from "@/components/site/verify-pass";

export const metadata = {
  title: "Verify Student Pass — Majhi Institution",
  description:
    "Verify a student pass issued by Majhi Institution of Humanities & Letters.",
};

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;

  return (
    <section className="border-b border-border/60 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <p className="text-xs uppercase tracking-[0.34em] text-primary">
          Pass Verification
        </p>
        <h1 className="mt-4 max-w-2xl font-display text-3xl leading-tight text-foreground sm:text-5xl">
          Confirm a student pass.
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          Enter the student code printed on the digital or physical ID card. The pass
          confirms enrolment only — no fee or guardian information is disclosed.
        </p>

        <div className="mt-10">
          <VerifyPass initialCode={code ?? ""} />
        </div>
      </div>
    </section>
  );
}
