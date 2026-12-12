"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { signUp } from "@/app/(auth)/actions";
import { signupSchema, type SignupInput } from "@/lib/validation/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HoppingDotSpinner } from "@/components/brand/hopping-dot-spinner";

export function SignupForm({ defaultReferrer }: { defaultReferrer?: string }) {
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { referrer: defaultReferrer ?? "" },
  });

  async function onSubmit(values: SignupInput) {
    setFormError(null);
    const res = await signUp(values);
    if (res?.error) setFormError(res.error);
    else if (res?.success) setSuccess(res.success);
  }

  if (success) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-8 text-center">
        <CheckCircle2 className="size-8 text-primary" />
        <p className="text-sm">{success}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError ? (
        <p className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive-foreground">
          <AlertCircle className="size-4 shrink-0" /> {formError}
        </p>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
        {errors.email ? (
          <p className="text-xs text-destructive-foreground">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          {...register("password")}
        />
        {errors.password ? (
          <p className="text-xs text-destructive-foreground">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="referrer">Who invited you? (optional)</Label>
        <Input
          id="referrer"
          type="text"
          placeholder="Invite code or email"
          {...register("referrer")}
        />
        <p className="text-xs text-muted-foreground">
          Enter your inviter&apos;s code or email so they get credit.
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <HoppingDotSpinner size={20} label="" /> : "Create account"}
      </Button>
    </form>
  );
}
