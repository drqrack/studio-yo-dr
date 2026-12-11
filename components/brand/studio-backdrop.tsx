import { cn } from "@/lib/utils";

/**
 * Inverted studio photo behind a left->right dark fade, for dark pages.
 * Absolutely positioned; place inside a `relative` container.
 */
export function StudioBackdrop({ className }: { className?: string }) {
  return <div aria-hidden className={cn("studio-backdrop", className)} />;
}
