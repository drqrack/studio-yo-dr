"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { onboardingSchema, type OnboardingInput } from "@/lib/validation/profile";

export async function completeOnboarding(
  input: OnboardingInput,
): Promise<{ error?: string }> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form" };
  }
  const v = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You are not signed in." };

  // Current T&C version to stamp onto the profile.
  const { data: settings } = await supabase
    .from("settings")
    .select("terms_current_version")
    .maybeSingle();

  const socials = {
    instagram: v.instagram || undefined,
    twitter: v.twitter || undefined,
    tiktok: v.tiktok || undefined,
  };

  const { error } = await supabase
    .from("profiles")
    .update({
      stage_name: v.stage_name,
      full_name: v.full_name,
      phone: v.phone,
      city: v.city,
      genres: v.genres,
      bio: v.bio || null,
      socials,
      profile_completed: true,
      terms_version: settings?.terms_current_version ?? "v1",
      terms_accepted_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) return { error: error.message };

  redirect("/dashboard");
}
