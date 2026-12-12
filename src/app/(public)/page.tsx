import Link from "next/link";
import { ArrowRight, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Crest } from "@/components/brand/crest";
import { Button } from "@/components/ui/button";
import { AdmissionInquiryForm } from "@/components/site/admission-form";
import { ARTS_TRACKS, ACADEMY } from "@/lib/academy";

const HIGHLIGHTS = [
  { label: "Classes", value: "V–XII", detail: "Secondary & Higher Secondary" },
  { label: "Disciplines", value: "5", detail: "Plus the humanities elective" },
  { label: "Mentorship", value: "Named", detail: "Asim Majhi, M.A. Arts" },
  { label: "Session", value: "2026–27", detail: "Enrolment open" },
];

const CHARTER = [
  "A deliberately small house where every pupil is known, corrected, and carried by a named mentor.",
  "Rigour in reading, writing and argument — the humanities taught as disciplines, not summaries.",
  "Parental visibility: guardians receive an itemised ledger and a verifiable digital pass.",
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--gold)_14%,transparent),transparent_62%)]"
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <Crest className="size-16 text-primary" />
              <p className="mt-8 text-xs uppercase tracking-[0.42em] text-primary">
                {ACADEMY.tagline}
              </p>
              <h1 className="mt-5 font-display text-4xl leading-[1.08] tracking-tight text-foreground sm:text-6xl">
                {ACADEMY.name}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                For discerning families seeking rigorous Arts &amp; Humanities mastery
                from Secondary through Higher Secondary. A quiet, exacting academic
                house in Kotulpur — built on mentorship, discipline and trust.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/admin/sign-in">
                    Access Admin &amp; Faculty Console
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/verify">
                    <ShieldCheck />
                    Verify Student Pass
                  </Link>
                </Button>
              </div>

              <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-7 border-t border-border/60 pt-8 sm:grid-cols-4">
                {HIGHLIGHTS.map((item) => (
                  <div key={item.label}>
                    <dt className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
                      {item.label}
                    </dt>
                    <dd className="mt-1 font-display text-2xl text-foreground">
                      {item.value}
                    </dd>
                    <dd className="mt-1 text-xs text-muted-foreground">{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <aside className="rounded-xl border border-border/70 bg-card/60 p-7 backdrop-blur-sm">
              <p className="text-[11px] uppercase tracking-[0.3em] text-primary">
                Lead Mentor
              </p>
              <p className="mt-4 font-display text-3xl text-foreground">
                {ACADEMY.mentor.name}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {ACADEMY.mentor.qualification}
              </p>
              <p className="text-sm text-muted-foreground">
                {ACADEMY.mentor.scope}
              </p>
              <div className="mt-6 space-y-2 border-t border-border/60 pt-5 text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                  <Phone className="size-4 text-primary" />
                  Mob: {ACADEMY.contactPhone}
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  {ACADEMY.location}
                </p>
              </div>
              <p className="mt-6 text-xs leading-relaxed text-muted-foreground/80">
                Guardians receive an itemised fee ledger and a verifiable digital pass
                for every enrolled pupil.
              </p>
            </aside>
          </div>
        </div>
      </section>

      <section id="charter" className="border-b border-border/60 py-20">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.34em] text-primary">
              Academic Charter
            </p>
            <h2 className="mt-4 font-display text-3xl leading-tight text-foreground sm:text-4xl">
              A house of letters, held to a standard.
            </h2>
          </div>
          <ul className="space-y-5">
            {CHARTER.map((item, index) => (
              <li key={item} className="flex gap-5 border-b border-border/50 pb-5 last:border-0">
                <span className="font-display text-lg text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[15px] leading-relaxed text-muted-foreground">
                  {item}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="curriculum" className="border-b border-border/60 bg-card/40 py-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <p className="text-xs uppercase tracking-[0.34em] text-primary">
            Arts Curriculum
          </p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl leading-tight text-foreground sm:text-4xl">
            Six disciplines, one method: read closely, argue precisely, write cleanly.
          </h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border/70 bg-border/70 sm:grid-cols-2 lg:grid-cols-3">
            {ARTS_TRACKS.map((track) => (
              <article key={track.name} className="bg-card p-7">
                <h3 className="font-display text-xl text-foreground">{track.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {track.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="faculty" className="border-b border-border/60 py-20">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.34em] text-primary">
              Faculty &amp; Mentorship
            </p>
            <h2 className="mt-4 font-display text-3xl leading-tight text-foreground sm:text-4xl">
              Mentorship, named and accountable.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              Every pupil is assigned a lead mentor who tracks scholarship, attendance
              and fees. Guardians reach the mentor directly — no office queue.
            </p>
          </div>
          <div className="rounded-xl border border-border/70 bg-card/60 p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-display text-2xl text-foreground">
                  {ACADEMY.mentor.name}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {ACADEMY.mentor.qualification}
                </p>
              </div>
              <span className="rounded-md border border-primary/35 px-3 py-1 text-xs text-primary">
                {ACADEMY.mentor.scope}
              </span>
            </div>
            <dl className="mt-7 grid gap-5 border-t border-border/60 pt-6 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Contact
                </dt>
                <dd className="mt-1 text-sm text-foreground">Mob: {ACADEMY.contactPhone}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Location
                </dt>
                <dd className="mt-1 text-sm text-foreground">{ACADEMY.location}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section id="campus" className="border-b border-border/60 bg-card/40 py-20">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.34em] text-primary">
              Campus &amp; Address
            </p>
            <h2 className="mt-4 font-display text-3xl leading-tight text-foreground sm:text-4xl">
              Kotulpur, at the edge of Hooghly.
            </h2>
            <dl className="mt-8 space-y-5 border-t border-border/60 pt-6">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Address
                </dt>
                <dd className="mt-1 text-sm text-foreground">{ACADEMY.location}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Office Hours
                </dt>
                <dd className="mt-1 text-sm text-foreground">{ACADEMY.hours}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Parent Inquiry
                </dt>
                <dd className="mt-1 text-sm text-foreground">
                  Mob: {ACADEMY.contactPhone}
                </dd>
              </div>
            </dl>
          </div>

          <div id="admission" className="rounded-xl border border-border/70 bg-card p-7">
            <h3 className="font-display text-2xl text-foreground">
              Admission &amp; parent inquiry
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Submit a request and the mentor will respond personally within one
              working day.
            </p>
            <AdmissionInquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
