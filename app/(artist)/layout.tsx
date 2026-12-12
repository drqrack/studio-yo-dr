import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  CalendarPlus,
  CalendarDays,
  UserPlus,
  Package,
  Settings,
} from "lucide-react";
import { AppShell, type NavItem } from "@/components/app/app-shell";
import { getSessionProfile } from "@/lib/auth";

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/book", label: "Book a session", icon: CalendarPlus },
  { href: "/bookings", label: "My bookings", icon: CalendarDays },
  { href: "/invite", label: "Invite & earn", icon: UserPlus },
  { href: "/bundles", label: "Bundles", icon: Package },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default async function ArtistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/login");
  if (!profile?.profile_completed) redirect("/onboarding");

  return (
    <AppShell
      nav={NAV}
      roleLabel="Artist"
      userName={profile.stage_name ?? user.email ?? "Artist"}
    >
      {children}
    </AppShell>
  );
}
