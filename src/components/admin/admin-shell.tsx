"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Users,
  X,
} from "lucide-react";
import { Crest } from "@/components/brand/crest";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/ledger", label: "Fee Ledger", icon: Receipt },
  { href: "/admin/id-cards", label: "ID Cards", icon: CreditCard },
];

export function AdminShell({
  children,
  name,
  email,
  role,
  designation,
}: {
  children: React.ReactNode;
  name: string;
  email: string;
  role: string;
  designation: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await authClient.signOut();
    router.push("/admin/sign-in");
    router.refresh();
  }

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
              active
                ? "bg-primary/12 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
            aria-current={active ? "page" : undefined}
          >
            <item.icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const identity = (
    <div className="rounded-lg border border-border/70 bg-card/60 p-3">
      <div className="flex items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-primary/30 font-display text-sm text-primary">
          {name
            .split(" ")
            .slice(0, 2)
            .map((part) => part[0])
            .join("")}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-foreground">{name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {designation ?? role.replace("_", " ")}
          </p>
        </div>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="mt-2 w-full justify-start text-muted-foreground"
        onClick={handleSignOut}
        disabled={signingOut}
      >
        <LogOut className="size-4" />
        {signingOut ? "Signing out…" : "Sign out"}
      </Button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border/70 bg-card/30 p-5 lg:flex">
        <Link href="/admin" className="flex items-center gap-3">
          <Crest className="size-10 text-primary" />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base tracking-[0.06em] text-foreground">
              MAJHI INSTITUTION
            </span>
            <span className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
              Console
            </span>
          </span>
        </Link>
        <div className="mt-8 flex-1">{nav}</div>
        {identity}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-border/70 px-4 sm:px-6 lg:hidden">
          <Link href="/admin" className="flex items-center gap-2">
            <GraduationCap className="size-5 text-primary" />
            <span className="font-display text-base tracking-[0.06em] text-foreground">
              MAJHI CONSOLE
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close navigation" : "Open navigation"}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </header>

        {open && (
          <div className="border-b border-border/70 bg-card/40 p-4 lg:hidden">
            {nav}
            <div className="mt-4">{identity}</div>
          </div>
        )}

        <main className="flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-9">{children}</main>
      </div>
    </div>
  );
}
