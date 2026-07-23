import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/hooks/useTheme";

export default function SettingsPage() {
  const { isDark, toggleTheme } = useTheme();
  const [prefs, setPrefs] = useState({
    urgentPush: true,
    weeklyDigest: true,
    smsAlerts: false,
    autoAccept: false,
  });
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Appearance, notifications, alerts, and automation preferences."
      />

      <div className="card-elevated divide-y p-2">
        <div className="flex items-center justify-between gap-6 p-5">
          <div>
            <Label className="text-base">Dark mode</Label>
            <p className="mt-1 text-sm text-muted-foreground">
              Toggle between dark and light color scheme using custom CSS variables.
            </p>
          </div>
          <Switch checked={isDark} onCheckedChange={toggleTheme} />
        </div>

        {[
          [
            "urgentPush",
            "Urgent donation alerts",
            "Push notify me when a high-urgency donation appears nearby.",
          ],
          [
            "weeklyDigest",
            "Weekly impact digest",
            "A summary of your rescues every Monday morning.",
          ],
          ["smsAlerts", "SMS alerts", "Text me when I'm assigned a pickup."],
          [
            "autoAccept",
            "Auto-accept matched donations",
            "Skip the confirmation and go straight to routing.",
          ],
        ].map(([key, label, desc]) => (
          <div key={key} className="flex items-center justify-between gap-6 p-5">
            <div>
              <Label className="text-base">{label}</Label>
              <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
            </div>
            <Switch
              checked={prefs[key]}
              onCheckedChange={(v) => setPrefs({ ...prefs, [key]: v })}
            />
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <Button onClick={() => toast.success("Preferences saved")}>Save preferences</Button>
      </div>
    </div>
  );
}
