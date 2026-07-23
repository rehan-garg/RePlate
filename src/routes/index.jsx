import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Timer,
  MapPin,
  Users,
  BarChart3,
  ShieldCheck,
  Leaf,
  Brain,
  Route as RouteIcon,
  Bell,
  Utensils,
} from "lucide-react";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";
import { APP_TAGLINE } from "@/constants";
import heroImg from "@/assets/hero-illustration.jpg";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  }),
};
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNavbar />
      <Hero />
      <LogosStrip />
      <Problem />
      <HowItWorks />
      <Features />
      <Impact />
      <Testimonials />
      <CTA />
      <SiteFooter />
    </div>
  );
}
function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-hero">
      <div className="absolute inset-0 bg-grid opacity-40" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pt-24">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="flex flex-col justify-center"
        >
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Powered by Gemini Vision
          </div>
          <h1 className="mt-5 max-w-xl font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            {APP_TAGLINE}
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            RePlate connects kitchens, NGOs, and volunteers in one live network — with AI urgency
            scoring that routes every surplus meal to the people who need it, on time.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link to="/auth" to="/auth?mode=register">
                Get started <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="#how-it-works">Learn more</a>
            </Button>
          </div>
          <div className="mt-10 grid max-w-md grid-cols-3 gap-4 text-sm">
            {[
              { k: "3.2M", v: "meals rescued" },
              { k: "1,240T", v: "CO\u2082 avoided" },
              { k: "820+", v: "partner kitchens" },
            ].map((s) => (
              <div key={s.v}>
                <div className="text-2xl font-semibold tracking-tight">{s.k}</div>
                <div className="text-xs text-muted-foreground">{s.v}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="relative aspect-[7/6] overflow-hidden rounded-3xl border shadow-[0_30px_80px_-30px_oklch(0.55_0.15_155/0.35)]">
            <img
              src={heroImg}
              alt="Food being rescued and shared"
              className="h-full w-full object-cover"
            />
          </div>
          <FloatingCard
            className="absolute -bottom-6 -left-4 sm:-left-8"
            icon={<Brain className="h-4 w-4" />}
            title="AI urgency"
            body="Paneer Butter Masala · 4h window"
            score="Urgent · 82"
            tone="danger"
          />
          <FloatingCard
            className="absolute -top-4 -right-4 sm:-right-8"
            icon={<RouteIcon className="h-4 w-4" />}
            title="Smart match"
            body="Volunteer 1.2 km · ETA 6m"
            score="Auto-assigned"
            tone="primary"
          />
        </motion.div>
      </div>
    </section>
  );
}
function FloatingCard({ className, icon, title, body, score, tone }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.6 }}
      className={`card-elevated w-64 p-4 ${className ?? ""}`}
    >
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary-soft text-primary">
          {icon}
        </span>
        {title}
      </div>
      <div className="mt-2 text-sm font-medium">{body}</div>
      <div
        className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${tone === "danger" ? "bg-danger/10 text-danger" : "bg-primary-soft text-primary"}`}
      >
        {score}
      </div>
    </motion.div>
  );
}
function LogosStrip() {
  const items = [
    "Taj Palace",
    "Bakehouse 42",
    "Robin Hood Army",
    "Cafe Verde",
    "Uday Foundation",
    "Marriott",
  ];
  return (
    <div className="border-y border-border/60 bg-muted/40">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:px-8">
        <span className="text-xs uppercase tracking-widest">Trusted by</span>
        {items.map((n) => (
          <span key={n} className="font-medium">
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}
function Problem() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-primary">
            The problem
          </div>
          <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
            One-third of food is wasted while millions go hungry.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Restaurants, hotels, bakeries and wedding venues produce edible surplus every day.
            Without a live routing system, that food expires before it can reach community kitchens
            and shelters. RePlate closes the gap in real time.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { k: "1.3B", v: "tonnes wasted / year" },
            { k: "828M", v: "people undernourished" },
            { k: "8%", v: "of global emissions" },
            { k: "6 hrs", v: "median edible window" },
          ].map((s) => (
            <div key={s.v} className="card-elevated p-6">
              <div className="font-display text-4xl text-primary">{s.k}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function HowItWorks() {
  const steps = [
    {
      icon: <Utensils className="h-5 w-5" />,
      title: "Kitchen logs surplus",
      body: "Snap a photo, add prep time and quantity. Under 30 seconds.",
    },
    {
      icon: <Brain className="h-5 w-5" />,
      title: "AI identifies & scores",
      body: "Gemini Vision names the dish and estimates rescue window + urgency.",
    },
    {
      icon: <RouteIcon className="h-5 w-5" />,
      title: "Smart match runs",
      body: "Nearest NGO and available volunteer are notified instantly.",
    },
    {
      icon: <MapPin className="h-5 w-5" />,
      title: "Pickup & delivery",
      body: "Volunteer navigates by map, confirms handoff, and impact updates live.",
    },
  ];
  return (
    <section id="how-it-works" className="border-t border-border/60 bg-muted/30 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-semibold uppercase tracking-widest text-primary">
            How it works
          </div>
          <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
            From surplus to served, in one workflow.
          </h2>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              custom={i}
              variants={fadeUp}
              className="card-elevated relative p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                {s.icon}
              </div>
              <div className="mt-4 text-xs font-semibold text-primary">STEP {i + 1}</div>
              <div className="mt-1 text-lg font-semibold">{s.title}</div>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
function Features() {
  const items = [
    {
      icon: <Brain />,
      title: "AI food identification",
      body: "Gemini Vision names the dish and its category with a confidence score.",
    },
    {
      icon: <Timer />,
      title: "Rescue window estimator",
      body: "Category, prep time, and storage decide how many hours are left.",
    },
    {
      icon: <Sparkles />,
      title: "Live urgency scoring",
      body: "Distance, quantity, and NGO demand compress into a 0\u2013100 signal.",
    },
    {
      icon: <RouteIcon />,
      title: "Smart NGO & volunteer match",
      body: "The right pickup arrives before the food expires \u2014 no manual triage.",
    },
    {
      icon: <MapPin />,
      title: "Leaflet-powered maps",
      body: "Visualise donors, volunteers, NGOs, and pickup routes on one canvas.",
    },
    {
      icon: <Bell />,
      title: "Real-time notifications",
      body: "Push urgent donations to nearby volunteers within seconds.",
    },
    {
      icon: <BarChart3 />,
      title: "Impact analytics",
      body: "Meals saved, kg of CO\u2082 avoided, and network performance \u2014 always fresh.",
    },
    {
      icon: <ShieldCheck />,
      title: "Role-based access",
      body: "Restaurants, NGOs, volunteers, and admins get workflows tuned to them.",
    },
  ];
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <div className="text-xs font-semibold uppercase tracking-widest text-primary">Features</div>
        <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
          The infrastructure for a hunger-free city.
        </h2>
      </div>
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((f) => (
          <div key={f.title} className="card-elevated p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
              {f.icon}
            </div>
            <div className="mt-4 font-semibold">{f.title}</div>
            <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
function Impact() {
  return (
    <section
      id="impact"
      className="border-t border-border/60 bg-primary py-24 text-primary-foreground"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest opacity-80">Impact</div>
            <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
              Every rescued meal is measurable.
            </h2>
            <p className="mt-4 max-w-lg opacity-90">
              Track meals delivered, food saved in kilograms, CO₂ avoided, and active volunteers —
              for a single kitchen or an entire city network.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { k: "3.2M", v: "meals rescued" },
              { k: "1,240T", v: "food saved" },
              { k: "3,100T", v: "CO\u2082 avoided" },
              { k: "12k+", v: "volunteers" },
            ].map((s) => (
              <div
                key={s.v}
                className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm"
              >
                <div className="font-display text-5xl">{s.k}</div>
                <div className="mt-1 text-sm opacity-80">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
function Testimonials() {
  const items = [
    {
      quote:
        "RePlate turned our end-of-service surplus from a headache into 200+ meals a week. The AI urgency badges mean we know what to log first.",
      name: "Anika Rao",
      role: "Head Chef, Cafe Verde",
    },
    {
      quote:
        "As an NGO, we finally see what's coming and when. The map view and volunteer ETAs are game-changing for our kitchen planning.",
      name: "Suresh Iyer",
      role: "Coordinator, Robin Hood Army",
    },
    {
      quote:
        "The volunteer leaderboard is addictive in the best way. I did 40 pickups last month and it felt effortless.",
      name: "Priya Nair",
      role: "Volunteer",
    },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <div className="text-xs font-semibold uppercase tracking-widest text-primary">
          Loved by the network
        </div>
        <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
          Trusted by kitchens, NGOs, and volunteers alike.
        </h2>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {items.map((t) => (
          <figure key={t.name} className="card-elevated p-6">
            <blockquote className="text-sm leading-relaxed">"{t.quote}"</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
function CTA() {
  return (
    <section className="border-t border-border/60">
      <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="card-elevated relative overflow-hidden p-10 text-center sm:p-14">
          <div className="absolute inset-0 bg-gradient-hero opacity-70" aria-hidden />
          <div className="relative">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Leaf className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
              Ready to rescue your first meal?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
              Get set up in under a minute. Free for restaurants, NGOs, and volunteers.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button size="lg" asChild>
                <Link to="/auth" to="/auth?mode=register">
                  Get started <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/features">See features</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
