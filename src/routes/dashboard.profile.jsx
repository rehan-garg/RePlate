import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { initials } from "@/utils/format";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    organization: user?.organization ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
  });
  if (!user) return null;
  function save(e) {
    e.preventDefault();
    updateProfile(form);
    toast.success("Profile updated");
  }
  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="How the network sees you." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-elevated p-6 text-center">
          <Avatar className="mx-auto h-24 w-24">
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
              {initials(user.name || user.email)}
            </AvatarFallback>
          </Avatar>
          <div className="mt-4 font-semibold">{user.name}</div>
          <div className="text-sm capitalize text-muted-foreground">{user.role}</div>
          {user.organization && (
            <div className="mt-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
              {user.organization}
            </div>
          )}
        </div>

        <form onSubmit={save} className="card-elevated space-y-4 p-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="org">Organization</Label>
              <Input
                id="org"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>
          <Button type="submit">Save changes</Button>
        </form>
      </div>
    </div>
  );
}
