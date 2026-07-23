import { Inbox } from "lucide-react";
export function EmptyState({ title, description, icon = <Inbox className="h-6 w-6" />, action }) {
  return (
    <div className="card-elevated flex flex-col items-center justify-center gap-3 p-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold">{title}</h3>
        {description && (
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
