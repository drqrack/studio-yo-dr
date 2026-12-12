import { redirect } from "next/navigation";
import { LayoutDashboard, Users, Settings } from "lucide-react";
import { AppShell, type NavItem } from "@/components/app/app-shell";
import { getSessionProfile } from "@/lib/auth";

const NAV: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/artists", label: "Artists", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/login");
  if (profile?.role !== "admin") redirect("/dashboard");

  return (
    <AppShell
      nav={NAV}
      roleLabel="Admin"
      userName={profile.stage_name ?? user.email ?? "Admin"}
    >
      {children}
    </AppShell>
  );
}
