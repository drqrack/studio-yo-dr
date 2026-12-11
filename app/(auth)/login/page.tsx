import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <Card className="card-surface">
      <CardContent className="space-y-6 p-8">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-muted-foreground">
            Log in to book sessions and sign your split sheets.
          </p>
        </div>
        <form className="space-y-4" aria-disabled>
          <Field label="Email" type="email" placeholder="you@email.com" />
          <Field label="Password" type="password" placeholder="••••••••" />
          <Button type="button" className="w-full" disabled>
            Log in
          </Button>
        </form>
        <p className="text-center text-xs text-muted-foreground">
          Authentication is wired up in Milestone 2.
        </p>
        <p className="text-center text-sm text-muted-foreground">
          No account?{" "}
          <Link href="/signup" className="text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  type,
  placeholder,
}: {
  label: string;
  type: string;
  placeholder: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        disabled
        className="h-11 w-full rounded-xl border border-border bg-background/60 px-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
      />
    </label>
  );
}
