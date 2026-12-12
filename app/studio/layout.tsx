import { redirect } from "next/navigation";
import { CalendarDays, Disc3, Clock } from "lucide-react";
import { AppShell, type NavItem } from "@/components/app/app-shell";
import { getSessionProfile } from "@/lib/auth";

const NAV: NavItem[] = [
  { href: "/studio", label: "Sessions", icon: CalendarDays },
  { href: "/studio/portfolio", label: "Portfolio", icon: Disc3 },
  { href: "/studio/availability", label: "Availability", icon: Clock },
];

export default async function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/login");
  if (profile?.role !== "engineer" && profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <AppShell
      nav={NAV}
      roleLabel="Engineer"
      userName={profile.stage_name ?? user.email ?? "Engineer"}
    >
      {children}
    </AppShell>
  );
}
