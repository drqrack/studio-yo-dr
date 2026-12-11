import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Sign up" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;

  return (
    <Card className="card-surface">
      <CardContent className="space-y-6 p-8">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-sm text-muted-foreground">
            Sign up free and start booking right away.
          </p>
        </div>

        {ref ? (
          <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-sm">
            <Badge>Invited</Badge>
            <span className="text-muted-foreground">
              Referral code <span className="font-semibold text-foreground">{ref}</span> applied.
            </span>
          </div>
        ) : null}

        <form className="space-y-4" aria-disabled>
          <Field label="Email" type="email" placeholder="you@email.com" />
          <Field label="Password" type="password" placeholder="At least 8 characters" />
          <Field
            label="Who invited you? (optional)"
            type="text"
            placeholder="Invite code or email"
            defaultValue={ref ?? ""}
          />
          <Button type="button" className="w-full" disabled>
            Create account
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          Sign-up &amp; the &quot;Who invited you?&quot; flow are wired up in
          Milestones 2–3.
        </p>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Log in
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
  defaultValue,
}: {
  label: string;
  type: string;
  placeholder: string;
  defaultValue?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        defaultValue={defaultValue}
        disabled
        className="h-11 w-full rounded-xl border border-border bg-background/60 px-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
      />
    </label>
  );
}
