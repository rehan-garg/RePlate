import { Trophy, Medal, Award } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { VOLUNTEERS } from "@/services/mockData";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/utils/format";

export default function LeaderboardPage() {
  const ranked = VOLUNTEERS.slice().sort((a, b) => b.score - a.score);
  const podium = ranked.slice(0, 3);
  const rest = ranked.slice(3);
  const iconFor = (i) =>
    i === 0 ? (
      <Trophy className="h-5 w-5 text-warning" />
    ) : i === 1 ? (
      <Medal className="h-5 w-5 text-muted-foreground" />
    ) : (
      <Award className="h-5 w-5 text-chart-3" />
    );
  return (
    <div className="space-y-8">
      <PageHeader
        title="Volunteer leaderboard"
        description="Rescues rewarded — top volunteers this month."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {podium.map((v, i) => (
          <div
            key={v.id}
            className="card-elevated p-6 text-center"
            style={{ transform: i === 0 ? "translateY(-8px)" : void 0 }}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft">
              {iconFor(i)}
            </div>
            <Avatar className="mx-auto mt-4 h-16 w-16">
              <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                {initials(v.name)}
              </AvatarFallback>
            </Avatar>
            <div className="mt-3 font-semibold">{v.name}</div>
            <div className="text-xs text-muted-foreground">
              #{i + 1} · {v.deliveries} deliveries
            </div>
            <div className="mt-3 font-display text-4xl text-primary">{v.score}</div>
          </div>
        ))}
      </div>

      <div className="card-elevated overflow-hidden">
        <div className="grid grid-cols-12 border-b bg-muted/40 px-6 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          <div className="col-span-1">#</div>
          <div className="col-span-5">Volunteer</div>
          <div className="col-span-3">Deliveries</div>
          <div className="col-span-3 text-right">Score</div>
        </div>
        {rest.map((v, i) => (
          <div
            key={v.id}
            className="grid grid-cols-12 items-center border-b px-6 py-4 last:border-0"
          >
            <div className="col-span-1 text-sm font-medium text-muted-foreground">{i + 4}</div>
            <div className="col-span-5 flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                  {initials(v.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="text-sm font-medium">{v.name}</div>
                <div className="text-xs text-muted-foreground">
                  {v.available ? "Available" : "Off duty"}
                </div>
              </div>
            </div>
            <div className="col-span-3 text-sm">{v.deliveries}</div>
            <div className="col-span-3 text-right font-semibold">{v.score}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
