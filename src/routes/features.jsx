import { Link } from "react-router-dom";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Bell,
  Brain,
  BarChart3,
  MapPin,
  Route as RouteIcon,
  ShieldCheck,
  Sparkles,
  Timer,
  Trophy,
  Utensils,
  QrCode,
} from "lucide-react";

const FEATURES = [
  {
    icon: <Brain />,
    title: "Gemini Vision food identification",
    body: "Upload a photo \u2014 RePlate names the dish and category with a confidence score.",
  },
  {
    icon: <Timer />,
    title: "Rescue window estimation",
    body: "Food category, prep time, and storage method combine into a live edible window.",
  },
  {
    icon: <Sparkles />,
    title: "AI urgency scoring",
    body: "Distance, quantity, volunteer supply, and NGO demand collapse into 0\u2013100.",
  },
  {
    icon: <RouteIcon />,
    title: "Smart NGO + volunteer matching",
    body: "Optimal NGO + volunteer + ETA is chosen automatically at donation time.",
  },
  {
    icon: <MapPin />,
    title: "Leaflet maps & routing",
    body: "Donors, volunteers, NGOs, and pickup routes on one live map.",
  },
  {
    icon: <Bell />,
    title: "Real-time notifications",
    body: "Push urgent donations to nearby volunteers within seconds.",
  },
  {
    icon: <QrCode />,
    title: "QR pickup verification",
    body: "Scan-and-go pickup and drop-off confirmations, tamper-evident.",
  },
  {
    icon: <Trophy />,
    title: "Volunteer leaderboards",
    body: "Score-driven engagement that keeps the network warm.",
  },
  {
    icon: <BarChart3 />,
    title: "Impact analytics",
    body: "Daily donations, categories, meals, CO\u2082 saved \u2014 all in one dashboard.",
  },
  {
    icon: <Utensils />,
    title: "Multi-role workflows",
    body: "Restaurants, NGOs, volunteers, and admins each get a tuned surface.",
  },
  {
    icon: <ShieldCheck />,
    title: "Role-based access",
    body: "JWT auth with strict role scoping and audit-friendly event history.",
  },
];
export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNavbar />
      <section className="bg-gradient-hero">
        <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-5xl tracking-tight sm:text-6xl">
            Every tool your rescue network needs.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
            RePlate combines AI, logistics, and community engagement into one product.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card-elevated p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                {f.icon}
              </div>
              <div className="mt-4 font-semibold">{f.title}</div>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 text-center">
          <Button size="lg" asChild>
            <Link to="/auth" to="/auth?mode=register">
              Get started <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
