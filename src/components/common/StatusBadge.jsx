import { cn } from "@/lib/utils";
const MAP = {
  pending: { label: "Awaiting NGO", className: "bg-muted text-muted-foreground border-border" },
  matched: { label: "Matched", className: "bg-accent text-accent-foreground border-accent" },
  accepted: { label: "Accepted", className: "bg-primary-soft text-primary border-primary/30" },
  in_transit: { label: "In transit", className: "bg-chart-3/15 text-chart-3 border-chart-3/30" },
  delivered: { label: "Delivered", className: "bg-success/10 text-success border-success/30" },
  expired: { label: "Expired", className: "bg-danger/10 text-danger border-danger/30" },
};
export function StatusBadge({ status, className }) {
  const cfg = MAP[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        cfg.className,
        className,
      )}
    >
      {cfg.label}
    </span>
  );
}
