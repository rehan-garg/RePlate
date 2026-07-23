import { cn } from "@/lib/utils";
import { urgencyColorClass, urgencyLabel } from "@/utils/urgency";
export function UrgencyBadge({ level, score, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        urgencyColorClass(level),
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          level === "high" && "bg-danger animate-pulse",
          level === "medium" && "bg-warning",
          level === "low" && "bg-success",
        )}
      />
      {urgencyLabel(level)}
      {score !== void 0 && <span className="opacity-70">· {score}</span>}
    </span>
  );
}
