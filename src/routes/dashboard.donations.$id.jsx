import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, MapPin, QrCode, Timer } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { UrgencyBadge } from "@/components/common/UrgencyBadge";
import { StatusBadge } from "@/components/common/StatusBadge";
import { MapView } from "@/components/map/MapView";
import { Button } from "@/components/ui/button";
import { useDonationsLoading } from "@/hooks/useDonations";
import { DonationDetailSkeleton } from "@/components/common/SkeletonLoaders";
import { donationStore } from "@/services/donationStore";
import { NGOS, VOLUNTEERS } from "@/services/mockData";
import { formatDateTime, relativeTime } from "@/utils/format";
import { useAuth } from "@/hooks/useAuth";

export default function DonationDetailPage() {
  const { id } = useParams();
  const { donations, isLoading } = useDonationsLoading();
  const donation = donations.find((d) => d.id === id);
  const { user } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return <DonationDetailSkeleton />;
  }

  if (!donation) {
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <h2 className="text-lg font-semibold">Donation not found</h2>
        <Button className="mt-4" onClick={() => navigate("/dashboard/")}>
          Back to dashboard
        </Button>
      </div>
    );
  }
  const ngo = donation.assignedNgoId ? NGOS.find((n) => n.id === donation.assignedNgoId) : NGOS[0];
  const volunteer = donation.assignedVolunteerId
    ? VOLUNTEERS.find((v) => v.id === donation.assignedVolunteerId)
    : void 0;
  const markers = [
    {
      id: donation.id,
      lat: donation.lat,
      lng: donation.lng,
      label: donation.foodName,
      kind: "donor",
    },
    ...(ngo ? [{ id: ngo.id, lat: ngo.lat, lng: ngo.lng, label: ngo.name, kind: "ngo" }] : []),
    ...(volunteer
      ? [
          {
            id: volunteer.id,
            lat: volunteer.lat,
            lng: volunteer.lng,
            label: volunteer.name,
            kind: "volunteer",
          },
        ]
      : []),
  ];
  const route =
    volunteer && ngo
      ? [
          { lat: volunteer.lat, lng: volunteer.lng },
          { lat: donation.lat, lng: donation.lng },
          { lat: ngo.lat, lng: ngo.lng },
        ]
      : void 0;
  const advance = (status, label, detail) => {
    donationStore.advance(donation.id, status, label, user?.name);
    toast.success(`Status updated: ${label}`, {
      description:
        detail || `Updated for ${donation.foodName} (${donation.quantityServings} servings).`,
    });
  };
  return (
    <div className="space-y-6">
      <PageHeader
        title={donation.foodName}
        description={`${donation.donorName} \xB7 logged ${relativeTime(donation.createdAt)}`}
        actions={
          <Button variant="outline" asChild>
            <Link to="/dashboard/">
              <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card-elevated overflow-hidden">
            {donation.imageUrl ? (
              <img
                src={donation.imageUrl}
                alt={donation.foodName}
                className="h-72 w-full object-cover"
              />
            ) : (
              <div className="flex h-56 items-center justify-center bg-gradient-hero">
                <span className="font-display text-3xl text-primary">{donation.foodName}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4 border-t p-6 sm:grid-cols-4">
              <Fact label="Servings" value={donation.quantityServings} />
              <Fact label="Category" value={donation.category} />
              <Fact label="Storage" value={donation.storageMethod.replace("_", " ")} capitalize />
              <Fact label="Deadline" value={relativeTime(donation.pickupDeadline)} />
            </div>
          </div>

          <div className="card-elevated p-4">
            <div className="mb-3 flex items-center justify-between px-2">
              <h3 className="text-base font-semibold">Live route</h3>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" /> {donation.address}
              </div>
            </div>
            <MapView center={donation} markers={markers} route={route} height={340} zoom={13} />
          </div>

          <div className="card-elevated p-6">
            <h3 className="text-base font-semibold">Timeline</h3>
            <ol className="mt-4 space-y-4">
              {donation.timeline.map((t, i) => (
                <li key={i} className="flex gap-3">
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{t.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatDateTime(t.at)}
                      {t.by && ` \xB7 ${t.by}`}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card-elevated p-6">
            <div className="flex items-center justify-between">
              <StatusBadge status={donation.status} />
              <UrgencyBadge level={donation.ai.urgencyLevel} score={donation.ai.urgencyScore} />
            </div>
            <div className="mt-4">
              <div className="text-xs text-muted-foreground">Rescue window</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-4xl">{donation.ai.rescueWindowHours}</span>
                <span className="text-sm text-muted-foreground">hours</span>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-xs text-muted-foreground">AI identification</div>
              <div className="mt-1 flex items-center justify-between">
                <span className="font-medium">{donation.ai.foodName}</span>
                <span className="text-sm text-primary">
                  {Math.round(donation.ai.confidence * 100)}%
                </span>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{donation.ai.notes}</p>
          </div>

          <div className="card-elevated p-6">
            <h3 className="text-sm font-semibold">Actions</h3>
            <div className="mt-3 flex flex-col gap-2">
              {donation.status === "pending" && (
                <Button
                  onClick={() =>
                    advance(
                      "matched",
                      "Matched to nearest NGO",
                      `Matched to ${ngo?.name || "local pantry"}.`,
                    )
                  }
                >
                  Match to NGO
                </Button>
              )}
              {donation.status === "matched" && (
                <Button
                  onClick={() =>
                    advance(
                      "accepted",
                      "NGO accepted",
                      `${ngo?.name || "NGO"} confirmed receipt schedule.`,
                    )
                  }
                >
                  NGO accepts
                </Button>
              )}
              {donation.status === "accepted" && (
                <Button
                  onClick={() =>
                    advance(
                      "in_transit",
                      "Volunteer en route",
                      "Courier assigned and traveling to pickup point.",
                    )
                  }
                >
                  Assign volunteer
                </Button>
              )}
              {donation.status === "in_transit" && (
                <Button
                  onClick={() =>
                    advance(
                      "delivered",
                      "Delivered",
                      `Rescued ${donation.quantityServings} servings successfully!`,
                    )
                  }
                >
                  <CheckCircle2 className="mr-1.5 h-4 w-4" /> Confirm delivery
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() =>
                  toast.info("Pickup QR Code Generated", {
                    description: `Digital verification pass for donation #${donation.id.slice(-6)}. Ready for driver scanning.`,
                  })
                }
              >
                <QrCode className="mr-1.5 h-4 w-4" /> Show QR
              </Button>
            </div>
          </div>

          <div className="card-elevated p-6">
            <h3 className="text-sm font-semibold">Assignment</h3>
            <ul className="mt-3 space-y-3 text-sm">
              <li className="flex items-center justify-between">
                <span className="text-muted-foreground">NGO</span>
                <span className="font-medium">{ngo?.name ?? "\u2014"}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-muted-foreground">Volunteer</span>
                <span className="font-medium">{volunteer?.name ?? "Auto-assign"}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-muted-foreground">Est. pickup</span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <Timer className="h-3.5 w-3.5" /> 8 min
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
function Fact({ label, value, capitalize }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={`mt-0.5 text-sm font-medium ${capitalize ? "capitalize" : ""}`}>{value}</div>
    </div>
  );
}
