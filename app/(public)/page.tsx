import Link from "next/link";
import Image from "next/image";
import {
  FileSignature,
  Gift,
  Check,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StudioBackdrop } from "@/components/brand/studio-backdrop";
import { VideoBackdrop } from "@/components/brand/video-backdrop";
import { Reveal } from "@/components/brand/reveal";
import {
  BASE_HOURLY_PESEWAS,
  BUNDLES,
  DISCOUNT_TIERS,
  FAQ,
  TEAM,
} from "@/lib/content";
import { formatGHS } from "@/lib/pricing/money";

const TEAM_IMAGES: Record<string, string> = {
  "dr-crack": "/brand/02-dr-crack-beat-production.png",
  spaceboy: "/brand/03-spaceboy-mixing-mastering.png",
};

// Real photos, overlaid in a corner of each team card's banner.
const TEAM_AVATARS: Record<
  string,
  { src: string; corner: string; borders: string }
> = {
  // Only the edges facing into the card get a border (matching the card border).
  "dr-crack": {
    src: "/brand/profile_pic.png",
    corner: "right-0",
    borders: "border-b border-l border-border",
  },
  spaceboy: {
    src: "/brand/spaceboy.png",
    corner: "left-0",
    borders: "border-b border-r border-border",
  },
};

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Reveal>
        <HowItWorks />
      </Reveal>
      <Reveal>
        <MeetTheTeam />
      </Reveal>
      <Reveal>
        <Pricing />
      </Reveal>
      <Reveal>
        <Referrals />
      </Reveal>
      <Reveal>
        <SplitSheets />
      </Reveal>
      <Reveal>
        <Bundles />
      </Reveal>
      <Reveal>
        <Faq />
      </Reveal>
      <Reveal>
        <FinalCta />
      </Reveal>
    </>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}

/* ─────────────────────────────── Hero ─────────────────────────────── */
function Hero() {
  return (
    <section className="relative overflow-hidden">
      <VideoBackdrop
        poster="/brand/04-vocal-booth-recording.png"
        fade="left"
        opacity={0.45}
      />
      <div className="container grid gap-10 py-20 md:grid-cols-2 md:items-center md:py-28">
        <div className="space-y-6">
          <Badge variant="outline" className="gap-1.5 py-1">
            Beats are free. You only pay for the room.
          </Badge>
          <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
            Book the studio.
            <br />
            Make the record.
          </h1>
          <p className="max-w-md text-lg text-muted-foreground">
            yo Dr. gets artists into the studio with Dr. Crack and Spaceboy —
            production, mixing and mastering at{" "}
            <span className="font-semibold text-foreground">
              {formatGHS(BASE_HOURLY_PESEWAS)}
            </span>{" "}
            / hour. Invite friends, unlock up to 30% off.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/signup">
                Start booking <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/#how">See how it works</Link>
            </Button>
          </div>
          <div className="flex items-center gap-6 pt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Check className="size-4 text-primary" /> Free beat production
            </span>
            <span className="flex items-center gap-2">
              <Check className="size-4 text-primary" /> No invite required
            </span>
          </div>
        </div>

        <div className="relative hidden md:block">
          <div className="overflow-hidden rounded-[20px] border border-border shadow-2xl shadow-black/40">
            <Image
              src="/brand/07-booking-studio-time.png"
              alt="Book a studio session at GH₵ 350 per hour"
              width={1600}
              height={1000}
              priority
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── How it works ─────────────────────────── */
function HowItWorks() {
  const steps = [
    {
      title: "Sign up & set your profile",
      body: "Create an account, complete a short profile and accept the terms. Booking opens immediately — no invite minimum.",
      image: "/brand/step-01-sign-up.png",
    },
    {
      title: "Pick a service & slot",
      body: "Choose production with Dr. Crack or mixing & mastering with Spaceboy, then book an available slot and pay.",
      image: "/brand/step-02-pick-a-slot.png",
    },
    {
      title: "Agree the split sheet",
      body: "Every production has a split sheet. Review, sign, and lock it — your session can't start until it's agreed.",
      image: "/brand/step-03-split-sheet.png",
    },
    {
      title: "Record & release",
      body: "Show up, make the record. Spaceboy mixes and masters so it's release-ready.",
      image: "/brand/step-04-record-release.png",
    },
  ];
  return (
    <section id="how" className="container scroll-mt-20 py-20">
      <div className="mb-12 max-w-xl space-y-3">
        <Eyebrow>How it works</Eyebrow>
        <h2 className="text-3xl font-bold sm:text-4xl">
          From sign-up to session in four steps
        </h2>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <Card
            key={s.title}
            className="card-surface group flex h-full flex-col overflow-hidden"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-background">
              <Image
                src={s.image}
                alt={s.title}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 font-heading text-xs font-bold tracking-wide text-primary-foreground">
                STEP 0{i + 1}
              </span>
            </div>
            <CardContent className="flex flex-1 flex-col gap-2 p-5">
              <h3 className="text-base font-semibold text-foreground">
                {s.title}
              </h3>
              <p className="text-sm text-muted-foreground">{s.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

/* ─────────────────────────── Meet the team ────────────────────────── */
function MeetTheTeam() {
  return (
    <section id="team" className="scroll-mt-20 border-y border-border bg-card/30 py-20">
      <div className="container">
        <div className="mb-12 max-w-xl space-y-3">
          <Eyebrow>Meet the team</Eyebrow>
          <h2 className="text-3xl font-bold sm:text-4xl">
            Two people. Every record.
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {TEAM.map((m) => (
            <Card key={m.slug} className="card-surface overflow-hidden">
              <div className="relative aspect-[16/9] w-full border-b border-border">
                <Image
                  src={TEAM_IMAGES[m.slug]}
                  alt={`${m.name} — ${m.title}`}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
                {TEAM_AVATARS[m.slug] ? (
                  <div
                    className={`absolute top-0 ${TEAM_AVATARS[m.slug].corner} ${TEAM_AVATARS[m.slug].borders} size-24 overflow-hidden sm:size-28`}
                  >
                    <Image
                      src={TEAM_AVATARS[m.slug].src}
                      alt={m.name}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                ) : null}
              </div>
              <CardContent className="space-y-5 p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-heading text-2xl font-bold">{m.name}</h3>
                    <p className="text-primary">{m.title}</p>
                  </div>
                  <Badge variant="muted">{m.tagline}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{m.bio}</p>
                <div className="flex flex-wrap gap-2">
                  {m.specialties.map((s) => (
                    <Badge key={s} variant="outline">
                      {s}
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-3 pt-1">
                  <Button asChild variant="secondary" size="sm">
                    <Link href={`/team/${m.slug}`}>View portfolio</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href="/signup">Book with {m.name.split(" ")[0]}</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────── Pricing ───────────────────────────── */
function Pricing() {
  return (
    <section id="pricing" className="container scroll-mt-20 py-20">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="space-y-5">
          <Eyebrow>Pricing</Eyebrow>
          <h2 className="text-3xl font-bold sm:text-4xl">
            Simple, honest studio rates
          </h2>
          <p className="text-muted-foreground">
            One rate for studio time. Dr. Crack&apos;s beat production is always
            free — you only pay for the hours you&apos;re in the room. Mixing &
            mastering with Spaceboy is priced per song.
          </p>
          <ul className="space-y-3">
            {[
              "Beat production by Dr. Crack: FREE",
              "Referral discounts up to 30% off the hourly rate",
              "Bundle hours used before any money is charged",
              "Transparent price breakdown before you pay",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <Card className="card-surface border-primary/30">
          <CardContent className="space-y-6 p-8">
            <div>
              <p className="text-sm text-muted-foreground">Studio time</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="font-heading text-5xl font-bold">
                  {formatGHS(BASE_HOURLY_PESEWAS)}
                </span>
                <span className="text-muted-foreground">/ hour</span>
              </p>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-primary/10 px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Gift className="size-4 text-primary" /> Beat production
              </span>
              <span className="font-heading font-bold text-primary">FREE</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Mixing &amp; mastering with Spaceboy is set per song — see the
              price when you book.
            </p>
            <Button asChild className="w-full" size="lg">
              <Link href="/signup">Create an account</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

/* ────────────────────────── Referral tiers ────────────────────────── */
function Referrals() {
  return (
    <section
      id="referrals"
      className="scroll-mt-20 border-y border-border bg-card/30 py-20"
    >
      <div className="container">
        <div className="mb-12 max-w-xl space-y-3">
          <Eyebrow>Invite & save</Eyebrow>
          <h2 className="text-3xl font-bold sm:text-4xl">
            Bring artists, unlock discounts
          </h2>
          <p className="text-muted-foreground">
            Share your invite code. Every artist who signs up with it counts
            right away. The highest tier you reach applies to all future
            bookings.
          </p>
        </div>
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div className="overflow-hidden rounded-[20px] border border-border">
            <Image
              src="/brand/06-invite-artists-discounts.png"
              alt="Invite artists to unlock studio discounts"
              width={1600}
              height={1000}
              className="h-auto w-full"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {DISCOUNT_TIERS.map((t) => {
              const discounted = Math.round(
                (BASE_HOURLY_PESEWAS * (100 - t.pct)) / 100,
              );
              return (
                <Card key={t.invites} className="card-surface">
                  <CardContent className="flex items-center justify-between gap-4 p-5">
                    <div>
                      <div className="font-heading text-3xl font-bold text-primary">
                        {t.pct}% off
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Invite{" "}
                        <span className="font-semibold text-foreground">
                          {t.invites} artists
                        </span>
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-background/50 px-3 py-2 text-sm">
                      <span className="font-semibold text-foreground">
                        {formatGHS(discounted)}
                      </span>
                      /hr
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────── Bundles ───────────────────────────── */
function Bundles() {
  return (
    <section id="bundles" className="container scroll-mt-20 py-20">
      <div className="mb-12 max-w-xl space-y-3">
        <Eyebrow>Bundles</Eyebrow>
        <h2 className="text-3xl font-bold sm:text-4xl">Buy hours, save more</h2>
        <p className="text-muted-foreground">
          Prepay for studio hours. Bundle hours are used before any money is
          charged on a booking.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {BUNDLES.map((b) => (
          <Card
            key={b.name}
            className={
              b.featured
                ? "card-surface relative border-primary/50"
                : "card-surface"
            }
          >
            {b.featured ? (
              <div className="absolute -top-3 left-6">
                <Badge>Most popular</Badge>
              </div>
            ) : null}
            <CardContent className="space-y-5 p-7">
              <div>
                <h3 className="font-heading text-xl font-bold">{b.name}</h3>
                <p className="text-sm text-muted-foreground">{b.description}</p>
              </div>
              <p className="flex items-baseline gap-2">
                <span className="font-heading text-4xl font-bold">
                  {formatGHS(b.pricePesewas)}
                </span>
              </p>
              <ul className="space-y-2">
                {b.perks.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <Button
                asChild
                className="w-full"
                variant={b.featured ? "default" : "secondary"}
              >
                <Link href="/signup">Get {b.name}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

/* ─────────────────────────── Split sheets ─────────────────────────── */
function SplitSheets() {
  return (
    <section className="container py-20">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="order-2 space-y-5 lg:order-1">
          <Eyebrow>Split sheets</Eyebrow>
          <h2 className="text-3xl font-bold sm:text-4xl">
            Agree the splits before the first take
          </h2>
          <p className="text-muted-foreground">
            Every production has a split sheet. Contributors, roles and
            percentages are set out and must total exactly 100%. Dr. Crack
            proposes the splits, you review and sign — and the session can&apos;t
            start until everyone has agreed.
          </p>
          <ul className="space-y-3">
            {[
              "Clear ownership for every contributor",
              "Review, request changes, or sign with one tap",
              "Locked, timestamped and exported to PDF for all parties",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm">
                <FileSignature className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="order-1 overflow-hidden rounded-[20px] border border-border lg:order-2">
          <Image
            src="/brand/05-split-sheet-signing.png"
            alt="A yo Dr. split sheet with contributor percentages totalling 100%"
            width={1600}
            height={1000}
            className="h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────── FAQ ─────────────────────────────── */
function Faq() {
  return (
    <section
      id="faq"
      className="scroll-mt-20 border-y border-border bg-card/30 py-20"
    >
      <div className="container max-w-3xl">
        <div className="mb-10 space-y-3">
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="text-3xl font-bold sm:text-4xl">Good to know</h2>
        </div>
        <div className="divide-y divide-border rounded-[20px] border border-border bg-card">
          {FAQ.map((item) => (
            <details key={item.q} className="group px-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="text-primary transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="pb-5 text-sm text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────── Final CTA ───────────────────────────── */
function FinalCta() {
  return (
    <section className="container py-24">
      <Card className="card-surface relative overflow-hidden border-primary/30">
        <StudioBackdrop
          image="/brand/08-team-dr-crack-and-spaceboy.png"
          fade="radial"
          opacity={0.5}
        />
        <CardContent className="relative flex flex-col items-center gap-6 px-6 py-16 text-center">
          <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">
            Your next record starts with one booking.
          </h2>
          <p className="max-w-md text-muted-foreground">
            Sign up free, complete your profile, and book a session with Dr.
            Crack or Spaceboy today.
          </p>
          <Button asChild size="lg">
            <Link href="/signup">
              Start booking <ArrowRight className="size-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
