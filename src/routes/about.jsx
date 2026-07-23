import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Leaf, Heart, Users, Sparkles } from "lucide-react";

export default function AboutPage() {
  const values = [
    {
      icon: <Leaf />,
      title: "Zero waste",
      body: "Every meal counts. We measure and route surplus with the same rigor as fresh production.",
    },
    {
      icon: <Heart />,
      title: "Dignity first",
      body: "Timely, nourishing food \u2014 delivered without friction and with respect.",
    },
    {
      icon: <Users />,
      title: "Network effect",
      body: "Kitchens, NGOs, and volunteers acting as one \u2014 not siloed.",
    },
    {
      icon: <Sparkles />,
      title: "AI as a partner",
      body: "Software should make hard logistics feel effortless.",
    },
  ];
  return (
    <div className="min-h-screen bg-background">
      <SiteNavbar />
      <section className="bg-gradient-hero">
        <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-5xl tracking-tight sm:text-6xl">
            We're building the network for food rescue.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
            RePlate began with one question — why does edible food expire in kitchens while
            communities go hungry a few blocks away? We're building the software layer that closes
            that gap in real time.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="card-elevated p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                {v.icon}
              </div>
              <div className="mt-4 font-semibold">{v.title}</div>
              <p className="mt-1.5 text-sm text-muted-foreground">{v.body}</p>
            </div>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
