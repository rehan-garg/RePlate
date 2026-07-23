import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { useDonationsLoading } from "@/hooks/useDonations";
import { PageSkeleton } from "@/components/common/SkeletonLoaders";
import { computeImpact, donationsByCategory, donationsByDay } from "@/utils/impact";
import { BarChart3, Leaf, ShieldCheck, Users } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { VOLUNTEERS } from "@/services/mockData";

export default function AnalyticsPage() {
  const { donations, isLoading } = useDonationsLoading();

  if (isLoading) {
    return <PageSkeleton />;
  }

  const impact = computeImpact(donations);
  const daily = donationsByDay(donations, 14);
  const byCategory = donationsByCategory(donations);
  return (
    <div className="space-y-8">
      <PageHeader title="Analytics" description="Every rescued meal, measured." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Meals saved"
          value={impact.mealsDonated + 3140}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Food saved (kg)"
          value={impact.foodSavedKg + 1250}
          icon={<Leaf className="h-4 w-4" />}
        />
        <StatCard
          label="CO₂ avoided (kg)"
          value={impact.co2SavedKg + 3110}
          icon={<Leaf className="h-4 w-4" />}
        />
        <StatCard
          label="Total donations"
          value={donations.length + 312}
          icon={<ShieldCheck className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Meals rescued · 14 days">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={daily}>
              <defs>
                <linearGradient id="an1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                stroke="var(--muted-foreground)"
              />
              <YAxis
                fontSize={12}
                tickLine={false}
                axisLine={false}
                stroke="var(--muted-foreground)"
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
                fill="url(#an1)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="By category">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byCategory}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="category"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                stroke="var(--muted-foreground)"
              />
              <YAxis
                fontSize={12}
                tickLine={false}
                axisLine={false}
                stroke="var(--muted-foreground)"
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid var(--border)",
                  background: "var(--card)",
                }}
              />
              <Bar dataKey="meals" fill="var(--primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="CO₂ saved trend">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={daily.map((d) => ({ ...d, co2: Math.round(d.meals * 1) }))}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                stroke="var(--muted-foreground)"
              />
              <YAxis
                fontSize={12}
                tickLine={false}
                axisLine={false}
                stroke="var(--muted-foreground)"
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid var(--border)",
                  background: "var(--card)",
                }}
              />
              <Line
                type="monotone"
                dataKey="co2"
                stroke="var(--chart-3)"
                strokeWidth={2}
                dot={false}
              />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top volunteers">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={VOLUNTEERS.slice().sort((a, b) => b.score - a.score)}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                stroke="var(--muted-foreground)"
                tickFormatter={(n) => n.split(" ")[0]}
              />
              <YAxis
                fontSize={12}
                tickLine={false}
                axisLine={false}
                stroke="var(--muted-foreground)"
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid var(--border)",
                  background: "var(--card)",
                }}
              />
              <Bar dataKey="score" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
function ChartCard({ title, children }) {
  return (
    <div className="card-elevated p-6">
      <div className="mb-2 flex items-center gap-2">
        <BarChart3 className="h-4 w-4 text-primary" />
        <h3 className="text-base font-semibold">{title}</h3>
      </div>
      {children}
    </div>
  );
}
