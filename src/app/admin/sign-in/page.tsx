import { redirect } from "next/navigation";
import { Crest } from "@/components/brand/crest";
import { SignInForm } from "@/components/admin/sign-in-form";
import { ACADEMY } from "@/lib/academy";
import { getAdminSession } from "@/lib/session";

export const metadata = {
  title: "Console Sign In — Majhi Institution",
};

export default async function AdminSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const session = await getAdminSession();
  const { redirectTo } = await searchParams;

  const safeRedirect =
    redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
      ? redirectTo
      : "/admin";

  if (session) {
    redirect(safeRedirect);
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center text-center">
            <Crest className="size-14 text-primary" />
            <h1 className="mt-5 font-display text-3xl text-foreground">
              Admin &amp; Faculty Console
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {ACADEMY.shortName} · {ACADEMY.session}
            </p>
          </div>

          <div className="mt-9 rounded-xl border border-border/70 bg-card p-7">
            <SignInForm redirectTo={safeRedirect} />
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Access is limited to registered faculty and administrators.
          </p>
        </div>
      </div>
    </div>
  );
}
