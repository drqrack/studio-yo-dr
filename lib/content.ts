/**
 * Static marketing content for Milestone 1 (landing + team pages).
 * These mirror the seed data and are replaced by DB reads in later milestones.
 */

export const BASE_HOURLY_PESEWAS = 35000; // GH₵ 350/hour

export type TeamMember = {
  slug: "dr-crack" | "spaceboy";
  name: string;
  title: string;
  tagline: string;
  specialties: string[];
  gear: string[];
  bio: string;
  credits: { title: string; artist: string; year?: string }[];
};

export const TEAM: TeamMember[] = [
  {
    slug: "dr-crack",
    name: "Dr. Crack",
    title: "Main Producer",
    tagline: "Beat production & recording.",
    specialties: ["Beat production", "Recording", "Arrangement", "Vocal tracking"],
    gear: [
      "Neumann TLM 103",
      "Universal Audio Apollo",
      "Ableton Live",
      "Yamaha HS8 monitors",
    ],
    bio: "Dr. Crack builds beats from the ground up and runs every recording session himself. Book him for production and recording — the beat is always free, you only pay for studio time.",
    credits: [
      { title: "Night Shift", artist: "Kwesi A.", year: "2024" },
      { title: "Accra Gold", artist: "Mina", year: "2024" },
      { title: "No Brakes", artist: "YT Boys", year: "2023" },
    ],
  },
  {
    slug: "spaceboy",
    name: "Spaceboy",
    title: "Sound Engineer",
    tagline: "Mixing & mastering.",
    specialties: ["Mixing", "Mastering", "Vocal tuning", "Stem mastering"],
    gear: [
      "SSL Fusion",
      "Pro Tools Ultimate",
      "FabFilter Pro bundle",
      "Focal Shape 65",
    ],
    bio: "Spaceboy is every yo Dr. artist's assigned sound engineer. He mixes and masters per song so your record is release-ready, loud, and clean.",
    credits: [
      { title: "Lowkey (Mix)", artist: "Adoma", year: "2024" },
      { title: "Riverside (Master)", artist: "J. Papi", year: "2024" },
      { title: "Tema Nights (Mix)", artist: "Kobby", year: "2023" },
    ],
  },
];

export function getTeamMember(slug: string) {
  return TEAM.find((m) => m.slug === slug);
}

export const DISCOUNT_TIERS = [
  { invites: 5, pct: 10 },
  { invites: 10, pct: 20 },
  { invites: 15, pct: 30 },
];

export const BUNDLES = [
  {
    name: "Starter",
    description: "A taste of the studio. Perfect for a single.",
    pricePesewas: 95000,
    hours: 3,
    validityDays: 30,
    perks: ["3 studio hours", "Free beat production", "Valid 30 days"],
  },
  {
    name: "EP",
    description: "Enough time to build out a short project.",
    pricePesewas: 280000,
    hours: 10,
    validityDays: 60,
    perks: ["10 studio hours", "Free beat production", "Priority slots", "Valid 60 days"],
    featured: true,
  },
  {
    name: "Album",
    description: "Serious studio time for a full body of work.",
    pricePesewas: 600000,
    hours: 24,
    validityDays: 120,
    perks: ["24 studio hours", "Free beat production", "Priority slots", "Valid 120 days"],
  },
];

export const FAQ = [
  {
    q: "How much does studio time cost?",
    a: "Studio time is GH₵ 350 per hour. Beat production by Dr. Crack is free — you only pay for the hours in the room. Mixing & mastering with Spaceboy is priced per song.",
  },
  {
    q: "Is the beat really free?",
    a: "Yes. When you book production with Dr. Crack, the beat itself costs GH₵ 0. You're only charged for studio hours (minus any referral discount you've unlocked).",
  },
  {
    q: "How do referral discounts work?",
    a: "Invite other artists with your code or link. Every artist who signs up with your code counts immediately. Hit 5 invites for 10% off, 10 for 20%, and 15+ for 30% off your hourly rate — applied automatically to all future bookings.",
  },
  {
    q: "What's a split sheet and why do I need one?",
    a: "A split sheet records who contributed to a song and their ownership percentages (totalling 100%). Every production session needs an agreed, signed split sheet before work can start — it protects everyone involved.",
  },
  {
    q: "Can I cancel a booking?",
    a: "You can cancel at least 24 hours before your session. Any bundle hours used are returned; money refunds are handled by the admin.",
  },
  {
    q: "Do I need an invite to join?",
    a: "No. Anyone can sign up and book right away once their profile is complete and they've accepted the terms. An invite just means your inviter gets closer to a discount.",
  },
];
