import { z } from "zod";

// Ghana mobile: 0XXXXXXXXX (10 digits) or +233XXXXXXXXX.
const ghanaPhone = /^(?:\+233|0)\d{9}$/;

export const GENRES = [
  "Afrobeats",
  "Afropop",
  "Hiplife",
  "Highlife",
  "Drill",
  "Hip-Hop",
  "R&B",
  "Gospel",
  "Reggae/Dancehall",
  "Amapiano",
  "Electronic",
  "Other",
] as const;

export const onboardingSchema = z.object({
  stage_name: z.string().trim().min(2, "Stage name is required").max(60),
  full_name: z.string().trim().min(2, "Your real name is required").max(100),
  phone: z
    .string()
    .trim()
    .regex(ghanaPhone, "Enter a valid Ghana number (0XXXXXXXXX or +233XXXXXXXXX)"),
  city: z.string().trim().min(2, "City is required").max(60),
  genres: z.array(z.string()).min(1, "Pick at least one genre").max(5),
  bio: z.string().trim().max(500).optional().or(z.literal("")),
  instagram: z.string().trim().max(120).optional().or(z.literal("")),
  twitter: z.string().trim().max(120).optional().or(z.literal("")),
  tiktok: z.string().trim().max(120).optional().or(z.literal("")),
  accept_terms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the Terms & Conditions" }),
  }),
});
export type OnboardingInput = z.infer<typeof onboardingSchema>;
