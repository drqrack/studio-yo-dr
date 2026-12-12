import Link from "next/link";
import { CalendarPlus, UserPlus, Gift, TicketPercent } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSessionProfile } from "@/lib/auth";
import { formatGHS } from "@/lib/pricing/money";

export default async function DashboardPage() {
  const { supabase, user, profile } = await getSessionProfile();

  const [{ data: count }, { data: discount }, { data: hours }, { data: settings }] =
    await Promise.all([
      supabase.rpc("get_referral_count", { p_user_id: user!.id }),
      supabase.rpc("get_referral_discount", { p_user_id: user!.id }),
      supabase.rpc("get_available_hours", { p_user_id: user!.id }),
      supabase.from("settings").select("base_hourly_rate").maybeSingle(),
    ]);

  const invites = count ?? 0;
  const pct = Number(discount ?? 0);
  const baseRate = settings?.base_hourly_rate ?? 35000;
  const yourRate = Math.round((baseRate * (100 - pct)) / 100);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <span className="eyebrow">Dashboard</span>
        <h1 className="text-3xl font-bold">
          Welcome, {profile?.stage_name ?? "artist"} 👋
        </h1>
        <p className="text-muted-foreground">
          Your invite code is{" "}
          <span className="font-semibold text-foreground">
            {profile?.invite_code}
          </span>
          .
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<TicketPercent className="size-5 text-primary" />}
          label="Your discount"
          value={pct > 0 ? `${pct}% off` : "No discount yet"}
          sub={`Rate: ${formatGHS(yourRate)}/hr`}
        />
        <StatCard
          icon={<UserPlus className="size-5 text-primary" />}
          label="Successful invites"
          value={`${invites}`}
          sub={pct >= 30 ? "Max tier reached" : "Invite more to save"}
        />
        <StatCard
          icon={<Gift className="size-5 text-primary" />}
          label="Bundle hours"
          value={`${hours ?? 0} h`}
          sub="Used before cash"
        />
      </div>

      <Card className="card-surface">
        <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Ready to record?</h2>
            <p className="text-sm text-muted-foreground">
              Book a session with Dr. Crack or Spaceboy. Beats are free.
            </p>
          </div>
          <div className="flex gap-3">
            <Button asChild>
              <Link href="/book">
                <CalendarPlus className="size-4" /> Book a session
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/invite">Invite artists</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div>
        <Badge variant="muted">More coming soon</Badge>
        <p className="mt-2 text-sm text-muted-foreground">
          Next session, split sheets to sign and full referral progress land in
          the next milestones.
        </p>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card className="card-surface">
      <CardContent className="space-y-2 p-5">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {icon} {label}
        </div>
        <div className="font-heading text-2xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground">{sub}</div>
      </CardContent>
    </Card>
  );
}
