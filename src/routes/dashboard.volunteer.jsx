import { toast } from "sonner";
import { Bike, CheckCircle2, MapPin, Trophy } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { MapView } from "@/components/map/MapView";
import { Button } from "@/components/ui/button";
import { useDonationsLoading } from "@/hooks/useDonations";
import { PageSkeleton } from "@/components/common/SkeletonLoaders";
import { donationStore } from "@/services/donationStore";
import { notificationStore } from "@/services/notificationStore";
import { CITY_CENTER, NGOS, VOLUNTEERS } from "@/services/mockData";
import { VolunteerDonationsExplorer } from "@/components/volunteer/VolunteerDonationsExplorer";

export default function VolunteerDashboard() {
  const { donations, isLoading } = useDonationsLoading();

  if (isLoading) {
    return <PageSkeleton />;
  }

  const pickups = donations.filter((d) => ["matched", "accepted"].includes(d.status));
  const inTransit = donations.filter((d) => d.status === "in_transit");
  const me = VOLUNTEERS[0];
  const meLocation = {
    lat: me.lat || 12.9716,
    lng: me.lng || 77.5946,
    name: "Koramangala Station",
    address: "Koramangala 5th Block, Bengaluru",
  };

  const markers = [
    ...donations
      .filter((d) => d.status !== "delivered")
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
    { id: me.id, lat: me.lat, lng: me.lng, label: "You", kind: "volunteer" },
  ];

  function accept(id, calculatedTravelMins) {
    const item = donations.find((d) => d.id === id);
    const eta = calculatedTravelMins ? `${calculatedTravelMins} mins` : "18 mins";
    const volName = me.name;

    donationStore.advance(
      id,
      "in_transit",
      `Volunteer ${volName} accepted pickup (ETA: ${eta})`,
      volName,
      {
        assignedVolunteerName: volName,
        estimatedPickupTime: eta,
      },
    );

    // Push real notification to donor
    notificationStore.add({
      userId: item?.donorId || "u_restaurant",
      title: "🛵 Pickup Accepted",
      message: `${volName} accepted pickup for "${item?.foodName || "food"}". Estimated arrival time: ~${eta}.`,
      type: "pickup_accepted",
    });

    toast.success("Pickup quest accepted! 🛵", {
      description: `Heading to ${item?.donorName || "donor"} (${item?.foodName || "food"}). Estimated arrival: ${eta}.`,
    });
  }

  function confirmDelivery(id) {
    const item = donations.find((d) => d.id === id);
    donationStore.advance(id, "delivered", "Delivered to NGO", me.name);
    toast.success("Delivery completed successfully! 🎉", {
      description: `Rescued ${item?.quantityServings || "surplus"} servings! +50 impact points added to your score.`,
    });
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Ready to ride, ${me.name.split(" ")[0]}?`}
        description="Explore nearby food donations, filter by distance/urgency, and accept delivery quests."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Nearby pickups"
          value={pickups.length}
          icon={<MapPin className="h-4 w-4" />}
        />
        <StatCard label="In transit" value={inTransit.length} icon={<Bike className="h-4 w-4" />} />
        <StatCard
          label="Deliveries"
          value={me.deliveries}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <StatCard
          label="Score"
          value={me.score}
          icon={<Trophy className="h-4 w-4" />}
          hint="Rank #1"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-elevated p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between px-2">
            <h2 className="text-base font-semibold">Live Route Map</h2>
            <span className="text-xs text-muted-foreground">GPS tracking active</span>
          </div>
          <MapView
            center={CITY_CENTER}
            markers={markers}
            route={
              inTransit[0]
                ? [
                    { lat: me.lat, lng: me.lng },
                    { lat: inTransit[0].lat, lng: inTransit[0].lng },
                    NGOS[0],
                  ]
                : void 0
            }
            height={380}
          />
        </div>

        <div className="card-elevated p-6">
          <h2 className="text-base font-semibold">Active Pickup</h2>
          {inTransit[0] ? (
            <div className="mt-3 space-y-3">
              <div>
                <div className="font-semibold text-foreground">{inTransit[0].foodName}</div>
                <div className="text-xs text-muted-foreground">{inTransit[0].donorName}</div>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3 text-sm space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Pickup</span>
                  <span className="font-medium text-xs">{inTransit[0].address}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Drop-off</span>
                  <span className="font-medium text-xs">{NGOS[0].name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">ETA</span>
                  <span className="font-semibold text-xs text-primary">
                    ~{inTransit[0].estimatedPickupTime || "15 mins"}
                  </span>
                </div>
              </div>
              <Button className="w-full" onClick={() => confirmDelivery(inTransit[0].id)}>
                Confirm Delivery to NGO
              </Button>
            </div>
          ) : (
            <div className="mt-3 py-6 text-center space-y-2">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <Bike className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium">No active pickup in progress</p>
              <p className="text-xs text-muted-foreground">
                Select and accept a nearby food donation from the list below to begin your mission.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Volunteer Food Donation Explorer Component with Filters */}
      <VolunteerDonationsExplorer
        donations={pickups}
        volunteerLocation={meLocation}
        onAcceptPickup={accept}
      />
    </div>
  );
}
