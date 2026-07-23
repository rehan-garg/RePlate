import { Leaf } from "lucide-react";
import { APP_NAME } from "@/constants";
import { cn } from "@/lib/utils";
export function Logo({ className, showWordmark = true }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_4px_12px_oklch(0.55_0.15_155/0.35)]">
        <Leaf className="h-4 w-4" strokeWidth={2.5} />
      </div>
      {showWordmark && <span className="text-lg font-semibold tracking-tight">{APP_NAME}</span>}
    </div>
  );
}
