import { cn } from "@/lib/utils";
import { HoppingDotSpinner } from "./hopping-dot-spinner";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
};

/** Empty-state block using the ring-with-dot motif. */
export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-[20px] border border-dashed border-border bg-card/40 px-6 py-14 text-center",
        className,
      )}
    >
      <HoppingDotSpinner size={48} label="" />
      <div className="space-y-1">
        <h3 className="text-lg font-semibold">{title}</h3>
        {description ? (
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
