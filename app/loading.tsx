import { HoppingDotSpinner } from "@/components/brand/hopping-dot-spinner";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <HoppingDotSpinner size={56} />
    </div>
  );
}
