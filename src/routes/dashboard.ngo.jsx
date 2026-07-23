import { toast } from "sonner";
import { AlarmClock, Building2, MapPin, Users } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { DonationCard } from "@/components/common/DonationCard";
import { EmptyState } from "@/components/common/EmptyState";
import { MapView } from "@/components/map/MapView";
import { Button } from "@/components/ui/button";
import { useDonationsLoading } from "@/hooks/useDonations";
import { PageSkeleton } from "@/components/common/SkeletonLoaders";
import { donationStore } from "@/services/donationStore";
import { NGOS, CITY_CENTER } from "@/services/mockData";

export default function NgoDashboard() {
  const { donations, isLoading } = useDonationsLoading();

  if (isLoading) {
    return <PageSkeleton />;
  }

  const nearby = donations.filter((d) => d.status === "pending" || d.status === "matched");
  const urgent = nearby.filter((d) => d.ai.urgencyLevel === "high");
  const active = donations.filter((d) => ["accepted", "in_transit"].includes(d.status));
  const markers = [
    ...donations
      .filter((d) => d.status !== "delivered" && d.status !== "expired")
      .map((d) => ({
        id: d.id,
        lat: d.lat,
        lng: d.lng,
        label: d.foodName,
        kind: "donor",
        address: d.address,
        servings: d.quantityServings,
      })),
    ...NGOS.map((n) => ({
      id: n.id,
      lat: n.lat,
      lng: n.lng,
      label: n.name,
      kind: "ngo",
      address: n.address,
    })),
  ];
  function accept(id) {
    const item = donations.find((d) => d.id === id);
    donationStore.advance(id, "accepted", "NGO accepted", "NGO");
    toast.success("Donation claim confirmed!", {
      description: `Reserving ${item?.foodName || "food"} (${item?.quantityServings || "surplus"} servings). Volunteer dispatch queued.`,
    });
    setTimeout(() => {
      donationStore.advance(id, "in_transit", "Volunteer assigned & en route", "System");
      toast.success("Volunteer Courier en route 🛵", {
        description: `Rider assigned for ${item?.foodName || "pickup"}. Estimated arrival in 8 minutes.`,
      });
    }, 1500);
  }
  return (
    <div className="space-y-8">
      <PageHeader
        title="NGO command center"
        description="Accept nearby donations and dispatch volunteers in one click."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Nearby donations"
          value={nearby.length}
          icon={<MapPin className="h-4 w-4" />}
        />
        <StatCard
          label="Urgent"
          value={urgent.length}
          icon={<AlarmClock className="h-4 w-4" />}
          hint="High urgency"
        />
        <StatCard label="In transit" value={active.length} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Kitchens today" value={12} icon={<Building2 className="h-4 w-4" />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-elevated p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between px-2">
            <h2 className="text-base font-semibold">Live map</h2>
            <span className="text-xs text-muted-foreground">Donors · NGOs · Volunteers</span>
          </div>
          <MapView center={CITY_CENTER} markers={markers} height={360} />
        </div>
        <div className="card-elevated p-6">
          <h2 className="text-base font-semibold">Urgent queue</h2>
          <p className="text-xs text-muted-foreground">Ordered by AI urgency score</p>
          <div className="mt-4 space-y-3">
            {nearby
              .sort((a, b) => b.ai.urgencyScore - a.ai.urgencyScore)
              .slice(0, 4)
              .map((d) => (
                <div key={d.id} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{d.foodName}</div>
                      <div className="text-xs text-muted-foreground">{d.donorName}</div>
                    </div>
                    <div className="text-right text-xs">
                      <div className="font-semibold text-primary">{d.ai.urgencyScore}</div>
                      <div className="text-muted-foreground">urgency</div>
                    </div>
                  </div>
                  <Button size="sm" className="mt-3 w-full" onClick={() => accept(d.id)}>
                    Accept & dispatch
                  </Button>
                </div>
              ))}
            {nearby.length === 0 && (
              <p className="text-sm text-muted-foreground">No pending donations right now.</p>
            )}
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Available donations</h2>
        {nearby.length === 0 ? (
          <EmptyState
            title="Nothing nearby yet"
            description="You'll be notified the moment surplus is logged."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nearby.map((d) => (
              <DonationCard key={d.id} donation={d} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
