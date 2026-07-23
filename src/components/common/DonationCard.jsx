import { Link } from "react-router-dom";
import { Clock, MapPin, Users } from "lucide-react";
import { UrgencyBadge } from "./UrgencyBadge";
import { StatusBadge } from "./StatusBadge";
import { relativeTime } from "@/utils/format";
export function DonationCard({ donation }) {
  return (
    <Link
      to={`/dashboard/donations/${donation.id}`}
      className="card-elevated block p-5 transition-all hover:card-elevated-hover"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <UrgencyBadge 
            level={donation?.ai?.urgencyLevel ?? "MEDIUM"} 
            score={donation?.ai?.urgencyScore ?? 50} />
            <StatusBadge status={donation.status} />
          </div>
          <h3 className="mt-3 truncate text-base font-semibold">{donation?.foodName ?? "Unknown Foodname"}</h3>
          <p className="text-sm text-muted-foreground">{donation?.donorName ?? "Unknown Donorname"}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-semibold text-primary">{donation?.quantityServings ?? "Unknown QuantityServings"}</div>
          <div className="text-xs text-muted-foreground">servings</div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          <span>{relativeTime(donation?.pickupDeadline ?? "Unknown PickupDeadline")}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" />
          <span className="truncate">{donation?.address?.split(",")[0] ?? "Unknown"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5" />
          <span>{donation?.category ?? "Unknown DonationCategory"}</span>
        </div>
      </div>
    </Link>
  );
}
