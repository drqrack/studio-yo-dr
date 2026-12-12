import { EmptyState } from "./empty-state";

/** Placeholder for routes that are wired up in a later milestone. */
export function ComingSoon({
  title,
  milestone,
  description,
}: {
  title: string;
  milestone: string;
  description?: string;
}) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      <EmptyState
        title={`${title} is on the way`}
        description={
          description ?? `This section is built in ${milestone}.`
        }
      />
    </div>
  );
}
