import Link from "next/link";
import { Crest } from "@/components/brand/crest";
import { ACADEMY } from "@/lib/academy";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Crest className="size-10 text-primary" />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg tracking-[0.08em] text-foreground">
              MAJHI INSTITUTION
            </span>
            <span className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">
              Humanities &amp; Letters
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <a href="/#charter" className="transition-colors hover:text-foreground">
            Charter
          </a>
          <a href="/#curriculum" className="transition-colors hover:text-foreground">
            Curriculum
          </a>
          <a href="/#faculty" className="transition-colors hover:text-foreground">
            Faculty
          </a>
          <a href="/#campus" className="transition-colors hover:text-foreground">
            Campus
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/verify">Verify Student Pass</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/admin/sign-in">Console</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-obsidian">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <Crest className="size-12 text-primary" />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            {ACADEMY.name}
          </p>
          <p className="mt-1 text-xs text-muted-foreground/80">{ACADEMY.tagline}</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-display text-base text-foreground">Lead Mentor</p>
          <p className="text-muted-foreground">{ACADEMY.mentor.name}</p>
          <p className="text-muted-foreground">{ACADEMY.mentor.qualification}</p>
          <p className="text-muted-foreground">{ACADEMY.mentor.scope}</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-display text-base text-foreground">Campus</p>
          <p className="text-muted-foreground">{ACADEMY.location}</p>
          <p className="text-muted-foreground">Mob: {ACADEMY.contactPhone}</p>
          <p className="text-muted-foreground">{ACADEMY.hours}</p>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground/80 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {ACADEMY.name}. All rights reserved.
          </p>
          <Link href="/admin/sign-in" className="hover:text-foreground">
            Admin &amp; Faculty Console
          </Link>
        </div>
      </div>
    </footer>
  );
}
