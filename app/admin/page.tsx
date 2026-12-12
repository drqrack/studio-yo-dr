import { ComingSoon } from "@/components/brand/coming-soon";

export const metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <ComingSoon
      title="Admin overview"
      milestone="Milestone 7"
      description="KPIs, bookings, artists, bundles, tiers, pricing and T&C management land in Milestone 7."
    />
  );
}
