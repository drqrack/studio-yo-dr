import type { Metadata } from "next";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default async function TermsPage() {
  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("settings")
    .select("terms_current_version, terms_file_path")
    .maybeSingle();

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const fileUrl =
    base && settings?.terms_file_path
      ? `${base}/storage/v1/object/public/${settings.terms_file_path}`
      : null;

  return (
    <div className="container max-w-3xl space-y-6 py-16">
      <span className="eyebrow">Legal</span>
      <h1 className="text-4xl font-bold">Terms &amp; Conditions</h1>
      <p className="text-muted-foreground">
        Current version:{" "}
        <span className="font-semibold text-foreground">
          {settings?.terms_current_version ?? "v1"}
        </span>
        . Artists accept these terms during onboarding; uploading a new version
        requires re-acceptance.
      </p>

      {fileUrl ? (
        <Button asChild>
          <a href={fileUrl} target="_blank" rel="noopener noreferrer">
            <Download className="size-4" /> Download the T&amp;C PDF
          </a>
        </Button>
      ) : (
        <div className="rounded-[20px] border border-dashed border-border bg-card/40 p-8 text-sm text-muted-foreground">
          The T&amp;C document hasn&apos;t been uploaded yet. An admin uploads it
          to the <code>legal</code> storage bucket; the download link appears
          here automatically.
        </div>
      )}
    </div>
  );
}
