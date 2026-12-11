import type { Metadata } from "next";
import Link from "next/link";
import { Check, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BASE_HOURLY_PESEWAS,
  BUNDLES,
  DISCOUNT_TIERS,
} from "@/lib/content";
import { formatGHS } from "@/lib/pricing/money";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Studio time at GH₵ 350/hour with free beat production. Referral discounts up to 30% and prepaid bundles.",
};

export default function PricingPage() {
  return (
    <div className="container space-y-20 py-16">
      <header className="max-w-2xl space-y-4">
        <span className="eyebrow">Pricing</span>
        <h1 className="text-4xl font-bold sm:text-5xl">
          One clear rate. Beats on us.
        </h1>
        <p className="text-lg text-muted-foreground">
          Studio time is {formatGHS(BASE_HOURLY_PESEWAS)} per hour. Beat
          production by Dr. Crack is always free — you only pay for the room.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="card-surface border-primary/30">
          <CardContent className="space-y-5 p-8">
            <Badge variant="muted">Production &amp; Recording</Badge>
            <p className="flex items-baseline gap-2">
              <span className="font-heading text-5xl font-bold">
                {formatGHS(BASE_HOURLY_PESEWAS)}
              </span>
              <span className="text-muted-foreground">/ hour</span>
            </p>
            <div className="flex items-center justify-between rounded-2xl bg-primary/10 px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Gift className="size-4 text-primary" /> Beat production
              </span>
              <span className="font-heading font-bold text-primary">FREE</span>
            </div>
            <p className="text-sm text-muted-foreground">With Dr. Crack.</p>
          </CardContent>
        </Card>

        <Card className="card-surface">
          <CardContent className="space-y-5 p-8">
            <Badge variant="muted">Mixing &amp; Mastering</Badge>
            <p className="flex items-baseline gap-2">
              <span className="font-heading text-5xl font-bold">Per song</span>
            </p>
            <p className="text-sm text-muted-foreground">
              With Spaceboy, your assigned sound engineer. The exact price is
              shown when you book — the same referral discount applies.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Referral discounts</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {DISCOUNT_TIERS.map((t) => {
            const discounted = Math.round(
              (BASE_HOURLY_PESEWAS * (100 - t.pct)) / 100,
            );
            return (
              <Card key={t.invites} className="card-surface">
                <CardContent className="space-y-2 p-6">
                  <div className="font-heading text-4xl font-bold text-primary">
                    {t.pct}% off
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t.invites} successful invites
                  </p>
                  <p className="text-sm">
                    {formatGHS(discounted)}
                    <span className="text-muted-foreground">/hr</span>
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Bundles</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {BUNDLES.map((b) => (
            <Card
              key={b.name}
              className={
                b.featured ? "card-surface border-primary/50" : "card-surface"
              }
            >
              <CardContent className="space-y-4 p-7">
                <h3 className="font-heading text-xl font-bold">{b.name}</h3>
                <p className="font-heading text-3xl font-bold">
                  {formatGHS(b.pricePesewas)}
                </p>
                <ul className="space-y-2">
                  {b.perks.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-center gap-4 rounded-[20px] border border-border bg-card/40 py-14 text-center">
        <h2 className="text-2xl font-bold">Ready when you are.</h2>
        <Button asChild size="lg">
          <Link href="/signup">Create an account</Link>
        </Button>
      </section>
    </div>
  );
}
