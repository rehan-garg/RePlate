import { cn } from "@/lib/utils";
import { formatNumber } from "@/utils/format";
export function StatCard({ label, value, icon, hint, trend, className, format = "number" }) {
  const display =
    typeof value === "number" && format === "number" ? formatNumber(value) : String(value);
  return (
    <div className={cn("card-elevated p-5 hover:card-elevated-hover", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        {icon && <span className="text-primary">{icon}</span>}
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight">{display}</div>
      {(hint || trend) && (
        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          {trend && <span className="font-medium text-success">{trend}</span>}
          {hint && <span>{hint}</span>}
        </div>
      )}
    </div>
  );
}
