"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { completeOnboarding } from "@/app/onboarding/actions";
import {
  onboardingSchema,
  type OnboardingInput,
  GENRES,
} from "@/lib/validation/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { HoppingDotSpinner } from "@/components/brand/hopping-dot-spinner";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function OnboardingForm({
  defaults,
  termsVersion,
  termsHref,
}: {
  defaults: { stage_name?: string; full_name?: string };
  termsVersion: string;
  termsHref: string;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      stage_name: defaults.stage_name ?? "",
      full_name: defaults.full_name ?? "",
      genres: [],
      accept_terms: undefined as unknown as true,
    },
  });

  const genres = watch("genres") ?? [];
  const accepted = watch("accept_terms");

  function toggleGenre(g: string) {
    const next = genres.includes(g)
      ? genres.filter((x) => x !== g)
      : [...genres, g];
    setValue("genres", next, { shouldValidate: true });
  }

  async function onSubmit(values: OnboardingInput) {
    setFormError(null);
    const res = await completeOnboarding(values);
    if (res?.error) setFormError(res.error);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {formError ? (
        <p className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive-foreground">
          <AlertCircle className="size-4 shrink-0" /> {formError}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Stage name" error={errors.stage_name?.message}>
          <Input {...register("stage_name")} placeholder="e.g. Kwesi" />
        </Field>
        <Field label="Real name" error={errors.full_name?.message}>
          <Input {...register("full_name")} placeholder="Full name" />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <Input {...register("phone")} placeholder="0XXXXXXXXX" inputMode="tel" />
        </Field>
        <Field label="City" error={errors.city?.message}>
          <Input {...register("city")} placeholder="Accra" />
        </Field>
      </div>

      <div className="space-y-2">
        <Label>Genres</Label>
        <div className="flex flex-wrap gap-2">
          {GENRES.map((g) => {
            const active = genres.includes(g);
            return (
              <button
                key={g}
                type="button"
                onClick={() => toggleGenre(g)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm transition-colors",
                  active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                {g}
              </button>
            );
          })}
        </div>
        {errors.genres ? (
          <p className="text-xs text-destructive-foreground">{errors.genres.message}</p>
        ) : null}
      </div>

      <Field label="Bio (optional)" error={errors.bio?.message}>
        <Textarea {...register("bio")} placeholder="Tell us about your sound…" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Instagram (optional)">
          <Input {...register("instagram")} placeholder="@handle" />
        </Field>
        <Field label="Twitter / X (optional)">
          <Input {...register("twitter")} placeholder="@handle" />
        </Field>
        <Field label="TikTok (optional)">
          <Input {...register("tiktok")} placeholder="@handle" />
        </Field>
      </div>

      <div className="rounded-xl border border-border bg-background/40 p-4">
        <label className="flex items-start gap-3">
          <Checkbox
            checked={accepted === true}
            onCheckedChange={(c) =>
              setValue("accept_terms", (c === true) as true, {
                shouldValidate: true,
              })
            }
          />
          <span className="text-sm text-muted-foreground">
            I accept the{" "}
            <Link
              href={termsHref}
              target="_blank"
              className="text-primary hover:underline"
            >
              Terms &amp; Conditions
            </Link>{" "}
            <span className="text-xs">({termsVersion})</span>.
          </span>
        </label>
        {errors.accept_terms ? (
          <p className="mt-2 text-xs text-destructive-foreground">
            {errors.accept_terms.message}
          </p>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <HoppingDotSpinner size={20} label="" /> : "Finish & start booking"}
      </Button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive-foreground">{error}</p> : null}
    </div>
  );
}
