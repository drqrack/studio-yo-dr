import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HoppingDotSpinner } from "@/components/brand/hopping-dot-spinner";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <HoppingDotSpinner size={64} label="" />
      <div className="space-y-2">
        <h1 className="font-heading text-5xl font-bold">This room&apos;s empty.</h1>
        <p className="text-muted-foreground">
          We couldn&apos;t find the page you were looking for.
        </p>
      </div>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/">Back home</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/signup">Sign up</Link>
        </Button>
      </div>
    </div>
  );
}
