import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Disc3, Wrench, Sparkles, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StudioBackdrop } from "@/components/brand/studio-backdrop";
import { TEAM, getTeamMember } from "@/lib/content";

const TEAM_IMAGES: Record<string, string> = {
  "dr-crack": "/brand/02-dr-crack-beat-production.png",
  spaceboy: "/brand/03-spaceboy-mixing-mastering.png",
};

export function generateStaticParams() {
  return TEAM.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = getTeamMember(slug);
  if (!member) return { title: "Team" };
  return {
    title: `${member.name} — ${member.title}`,
    description: member.bio,
  };
}

export default async function TeamMemberPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = getTeamMember(slug);
  if (!member) notFound();

  const firstName = member.name.split(" ")[0];

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <StudioBackdrop
          image={TEAM_IMAGES[member.slug]}
          fade="left"
          opacity={0.42}
          priority
        />
        <div className="container py-16 md:py-20">
          <Link
            href="/#team"
            className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to team
          </Link>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-4">
              <span className="eyebrow">{member.title}</span>
              <h1 className="text-5xl font-bold sm:text-6xl">{member.name}</h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                {member.tagline}
              </p>
            </div>
            <Button asChild size="lg">
              <Link href="/signup">Book with {firstName}</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="container grid gap-10 py-16 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Sparkles className="size-5 text-primary" /> About
            </h2>
            <p className="text-muted-foreground">{member.bio}</p>
          </section>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Disc3 className="size-5 text-primary" /> Selected credits
            </h2>
            <div className="divide-y divide-border rounded-[20px] border border-border bg-card">
              {member.credits.map((c) => (
                <div
                  key={`${c.title}-${c.artist}`}
                  className="flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Play className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium">{c.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {c.artist}
                      </p>
                    </div>
                  </div>
                  {c.year ? (
                    <Badge variant="muted">{c.year}</Badge>
                  ) : null}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Embedded audio and full discography coming soon.
            </p>
          </section>
        </div>

        <aside className="space-y-6">
          <Card className="card-surface">
            <CardContent className="space-y-3 p-6">
              <h3 className="flex items-center gap-2 font-semibold">
                <Sparkles className="size-4 text-primary" /> Specialties
              </h3>
              <div className="flex flex-wrap gap-2">
                {member.specialties.map((s) => (
                  <Badge key={s} variant="outline">
                    {s}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="card-surface">
            <CardContent className="space-y-3 p-6">
              <h3 className="flex items-center gap-2 font-semibold">
                <Wrench className="size-4 text-primary" /> Gear
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {member.gear.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card className="card-surface border-primary/30">
            <CardContent className="space-y-3 p-6 text-center">
              <p className="text-sm text-muted-foreground">
                Ready to work with {firstName}?
              </p>
              <Button asChild className="w-full">
                <Link href="/signup">Book a session</Link>
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
