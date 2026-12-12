import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/brand/logo";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { getSessionProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Set up your profile" };

export default async function OnboardingPage() {
  const { supabase, user, profile } = await getSessionProfile();
  if (!user) redirect("/login");
  if (profile?.profile_completed) redirect("/dashboard");

  const { data: settings } = await supabase
    .from("settings")
    .select("terms_current_version")
    .maybeSingle();

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-5 py-10">
      <div className="mb-8">
        <Logo className="h-7" />
      </div>
      <div className="mb-8 space-y-2">
        <span className="eyebrow">Almost there</span>
        <h1 className="text-3xl font-bold">Set up your artist profile</h1>
        <p className="text-muted-foreground">
          A few details and you&apos;ll be ready to book. You can edit these
          later in settings.
        </p>
      </div>
      <Card className="card-surface">
        <CardContent className="p-6 sm:p-8">
          <OnboardingForm
            defaults={{
              stage_name: profile?.stage_name ?? "",
              full_name: profile?.full_name ?? "",
            }}
            termsVersion={settings?.terms_current_version ?? "v1"}
            termsHref="/terms"
          />
        </CardContent>
      </Card>
    </div>
  );
}
