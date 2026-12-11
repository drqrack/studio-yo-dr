import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <div className="container max-w-3xl space-y-6 py-16">
      <span className="eyebrow">Legal</span>
      <h1 className="text-4xl font-bold">Terms &amp; Conditions</h1>
      <p className="text-muted-foreground">
        The current Terms &amp; Conditions document will be published here and
        made available to download from your dashboard. Artists accept the terms
        during onboarding; uploading a new version requires re-acceptance.
      </p>
      <div className="rounded-[20px] border border-dashed border-border bg-card/40 p-8 text-sm text-muted-foreground">
        The signed T&amp;C PDF is served from secure storage. This page is wired
        to the live document in a later milestone.
      </div>
    </div>
  );
}
