import { Link } from "react-router-dom";
import { ChefHat, Flame, Leaf, PlusCircle, Utensils } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { DonationCard } from "@/components/common/DonationCard";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useDonationsLoading } from "@/hooks/useDonations";
import { PageSkeleton } from "@/components/common/SkeletonLoaders";
import { computeImpact } from "@/utils/impact";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { donationsByDay } from "@/utils/impact";

export default function RestaurantDashboard() {
  const { user } = useAuth();
  const { donations, isLoading } = useDonationsLoading();

  if (isLoading) {
    return <PageSkeleton />;
  }

  const mine = donations;
  const active = mine.filter((d) => d.status !== "delivered" && d.status !== "expired");
  const impact = computeImpact(mine);
  const daily = donationsByDay(mine, 7);
  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "chef"}`}
        description="Track your surplus donations and the meals you've helped rescue."
        actions={
          <Button asChild>
            <Link to="/dashboard/donations/new">
              <PlusCircle className="mr-1.5 h-4 w-4" /> New donation
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Meals donated"
          value={impact.mealsDonated}
          icon={<Utensils className="h-4 w-4" />}
          trend="+18%"
          hint="vs last week"
        />
        <StatCard
          label="Food saved (kg)"
          value={impact.foodSavedKg}
          icon={<ChefHat className="h-4 w-4" />}
        />
        <StatCard
          label="Active donations"
          value={impact.activeDonations}
          icon={<Flame className="h-4 w-4" />}
        />
        <StatCard
          label="CO₂ avoided (kg)"
          value={impact.co2SavedKg}
          icon={<Leaf className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-elevated p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Meals rescued this week</h2>
              <p className="text-xs text-muted-foreground">Daily servings routed to NGOs</p>
            </div>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="meals"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fill="url(#g)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-elevated p-6">
          <h2 className="text-base font-semibold">Your impact</h2>
          <p className="text-xs text-muted-foreground">All time</p>
          <div className="mt-5 space-y-4">
            <ImpactRow label="Meals donated" value={impact.mealsDonated} />
            <ImpactRow label="Food saved" value={`${impact.foodSavedKg} kg`} />
            <ImpactRow label="CO₂ avoided" value={`${impact.co2SavedKg} kg`} />
            <ImpactRow label="Completed" value={impact.completedDonations} />
          </div>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Active donations</h2>
          <span className="text-sm text-muted-foreground">{active.length} live</span>
        </div>
        {active.length === 0 ? (
          <EmptyState
            title="No active donations"
            description="Log your next surplus in under 30 seconds."
            action={
              <Button asChild>
                <Link to="/dashboard/donations/new">
                  <PlusCircle className="mr-1.5 h-4 w-4" /> New donation
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((d) => (
              <DonationCard key={d.id} donation={d} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
function ImpactRow({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-border/60 pb-2 last:border-0 last:pb-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-lg font-semibold">{value}</span>
    </div>
  );
}
