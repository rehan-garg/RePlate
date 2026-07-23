import { Building2, Leaf, ShieldCheck, Users } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { MapView } from "@/components/map/MapView";
import { useDonationsLoading } from "@/hooks/useDonations";
import { PageSkeleton } from "@/components/common/SkeletonLoaders";
import { computeImpact, donationsByCategory, donationsByDay } from "@/utils/impact";
import { CITY_CENTER, NGOS, VOLUNTEERS } from "@/services/mockData";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];
export default function AdminDashboard() {
  const { donations, isLoading } = useDonationsLoading();

  if (isLoading) {
    return <PageSkeleton />;
  }

  const impact = computeImpact(donations);
  const daily = donationsByDay(donations, 14);
  const byCategory = donationsByCategory(donations);
  const markers = [
    ...donations.map((d) => ({
      id: d.id,
      lat: d.lat,
      lng: d.lng,
      label: d.foodName,
      kind: "donor",
    })),
    ...NGOS.map((n) => ({
      id: n.id,
      lat: n.lat,
      lng: n.lng,
      label: n.name,
      kind: "ngo",
    })),
    ...VOLUNTEERS.map((v) => ({
      id: v.id,
      lat: v.lat,
      lng: v.lng,
      label: v.name,
      kind: "volunteer",
    })),
  ];
  return (
    <div className="space-y-8">
      <PageHeader
        title="Network analytics"
        description="A live view of every kitchen, NGO, volunteer, and rescued meal."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total donations"
          value={donations.length + 312}
          icon={<ShieldCheck className="h-4 w-4" />}
          trend="+12%"
        />
        <StatCard
          label="Meals saved"
          value={impact.mealsDonated + 3140}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="CO₂ reduced (kg)"
          value={impact.co2SavedKg + 1260}
          icon={<Leaf className="h-4 w-4" />}
        />
        <StatCard
          label="Active NGOs"
          value={NGOS.length + 18}
          icon={<Building2 className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-elevated p-6 lg:col-span-2">
          <h2 className="text-base font-semibold">Daily donations · last 14 days</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily}>
                <defs>
                  <linearGradient id="admin-g" x1="0" y1="0" x2="0" y2="1">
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
                  name="Meals"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fill="url(#admin-g)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-elevated p-6">
          <h2 className="text-base font-semibold">Category mix</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byCategory}
                  dataKey="meals"
                  nameKey="category"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {byCategory.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-elevated p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between px-2">
            <h2 className="text-base font-semibold">Network heatmap</h2>
            <span className="text-xs text-muted-foreground">Every actor, plotted live</span>
          </div>
          <MapView center={CITY_CENTER} markers={markers} height={360} />
        </div>
        <div className="card-elevated p-6">
          <h2 className="text-base font-semibold">Volunteers by pickups</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={VOLUNTEERS.slice().sort((a, b) => b.deliveries - a.deliveries)}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(n) => n.split(" ")[0]}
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
                <Bar dataKey="deliveries" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
