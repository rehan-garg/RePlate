import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Bike,
  Building2,
  CheckCircle2,
  ChefHat,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Phone,
  PlusCircle,
  Search,
  ShieldAlert,
  Sparkles,
  Trophy,
  X,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import { useAuth } from "@/hooks/useAuth";
import { useDonations } from "@/hooks/useDonations";
import { donationStore } from "@/services/donationStore";
import { NGOS, CITY_CENTER } from "@/services/mockData";
import { relativeTime } from "@/utils/format";
import { cn } from "@/lib/utils";

export function QuickActionsMenu() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const donations = useDonations();
  const menuRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'pickup' | 'pantries' | 'emergency' | null

  // Keyboard shortcut: Alt+Q or Cmd+K to toggle quick actions
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.altKey && e.key.toLowerCase() === "q") || (e.key === "Escape" && isOpen)) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Click outside to close menu
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const activeDonationsCount = donations.filter((d) =>
    ["pending", "matched", "accepted", "in_transit"].includes(d.status),
  ).length;

  return (
    <>
      <motion.div
        ref={menuRef}
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 350, damping: 25, delay: 0.1 }}
        className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3"
      >
        {/* Floating Quick Menu Card */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              id="quick-actions-panel"
              role="region"
              aria-label="Quick Actions Floating Menu"
              initial={{ opacity: 0, scale: 0.88, y: 20, transformOrigin: "bottom right" }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 20 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className="w-80 rounded-2xl border border-border/80 bg-background/95 p-4 shadow-2xl backdrop-blur-xl dark:bg-card/95 sm:w-96"
            >
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <motion.div
                    whileHover={{ rotate: 180 }}
                    transition={{ duration: 0.4 }}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary"
                  >
                    <Zap className="h-4 w-4" />
                  </motion.div>
                  <div>
                    <h2 className="text-sm font-semibold tracking-tight">Quick Actions</h2>
                    <p className="text-[11px] text-muted-foreground">
                      Accessibility & Direct Shortcuts
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="hidden rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground sm:inline-block">
                    Alt+Q
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-full hover:bg-muted"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close Quick Actions Menu"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.05, delayChildren: 0.03 },
                  },
                }}
                className="mt-3 space-y-1.5"
              >
                {/* Action 1: Report a Pickup */}
                <motion.button
                  variants={{
                    hidden: { opacity: 0, x: 12, y: 6 },
                    visible: { opacity: 1, x: 0, y: 0 },
                  }}
                  whileHover={{ scale: 1.02, x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setIsOpen(false);
                    setActiveModal("pickup");
                  }}
                  className="group flex w-full items-center justify-between rounded-xl p-2.5 text-left transition-colors hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label="Report a Pickup action"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 transition-transform group-hover:scale-110 dark:bg-amber-500/20 dark:text-amber-400">
                      <Bike className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground group-hover:text-primary">
                        Report a Pickup
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Record food pickup or mark transit status
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </motion.button>

                {/* Action 2: Find Nearby Pantries */}
                <motion.button
                  variants={{
                    hidden: { opacity: 0, x: 12, y: 6 },
                    visible: { opacity: 1, x: 0, y: 0 },
                  }}
                  whileHover={{ scale: 1.02, x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setIsOpen(false);
                    setActiveModal("pantries");
                  }}
                  className="group flex w-full items-center justify-between rounded-xl p-2.5 text-left transition-colors hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label="Find Nearby Pantries action"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 transition-transform group-hover:scale-110 dark:bg-emerald-500/20 dark:text-emerald-400">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground group-hover:text-primary">
                        Find Nearby Pantries
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Locate food banks, NGOs & drop sites
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </motion.button>

                {/* Action 3: Log Surplus Food */}
                <motion.button
                  variants={{
                    hidden: { opacity: 0, x: 12, y: 6 },
                    visible: { opacity: 1, x: 0, y: 0 },
                  }}
                  whileHover={{ scale: 1.02, x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setIsOpen(false);
                    navigate("/dashboard/donations/new");
                  }}
                  className="group flex w-full items-center justify-between rounded-xl p-2.5 text-left transition-colors hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label="Log Surplus Food action"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-110">
                      <ChefHat className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground group-hover:text-primary">
                        Log Surplus Food
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Post excess meals with AI urgency check
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </motion.button>

                {/* Action 4: Request Emergency Rescue */}
                <motion.button
                  variants={{
                    hidden: { opacity: 0, x: 12, y: 6 },
                    visible: { opacity: 1, x: 0, y: 0 },
                  }}
                  whileHover={{ scale: 1.02, x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setIsOpen(false);
                    setActiveModal("emergency");
                  }}
                  className="group flex w-full items-center justify-between rounded-xl p-2.5 text-left transition-colors hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label="Request Emergency Rescue action"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/10 text-destructive transition-transform group-hover:scale-110">
                      <ShieldAlert className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground group-hover:text-primary">
                        Request Emergency Food
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Flag urgent shortage or imminent expire
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </motion.button>

                {/* Quick Navigation Links */}
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 6 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  className="mt-2 grid grid-cols-2 gap-2 border-t pt-2.5"
                >
                  <Link
                    to="/dashboard/volunteer"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-lg border bg-muted/40 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <Compass className="h-3.5 w-3.5 text-primary" /> Active Quests
                  </Link>
                  <Link
                    to="/dashboard/leaderboard"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-lg border bg-muted/40 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <Trophy className="h-3.5 w-3.5 text-amber-500" /> Leaderboard
                  </Link>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Action Toggle Button with Spring Animations & Hover Effects */}
        <motion.div
          whileHover={{ scale: 1.06, y: -2 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="relative"
        >
          <Button
            size="lg"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            aria-controls="quick-actions-panel"
            aria-label="Open Quick Actions Floating Menu"
            className={cn(
              "relative h-14 rounded-full px-5 shadow-2xl transition-all duration-300 focus-visible:ring-2 focus-visible:ring-offset-2",
              isOpen
                ? "bg-slate-900 text-white shadow-slate-900/30 dark:bg-slate-100 dark:text-slate-900"
                : "bg-primary text-primary-foreground shadow-primary/30 hover:shadow-primary/40",
            )}
          >
            <div className="flex items-center gap-2.5 font-medium tracking-tight">
              <motion.div
                animate={{ rotate: isOpen ? 90 : 0, scale: isOpen ? 1.1 : 1 }}
                transition={{ type: "spring", stiffness: 350, damping: 22 }}
              >
                {isOpen ? <X className="h-5 w-5" /> : <Zap className="h-5 w-5 fill-current" />}
              </motion.div>
              <span className="text-sm font-semibold">Quick Actions</span>
            </div>
          </Button>

          {activeDonationsCount > 0 && !isOpen && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
              className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white shadow-md ring-2 ring-background"
            >
              <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-amber-500/60" />
              {activeDonationsCount}
            </motion.span>
          )}
        </motion.div>
      </motion.div>

      {/* Modals for Quick Actions */}
      <ReportPickupModal
        open={activeModal === "pickup"}
        onOpenChange={(val) => !val && setActiveModal(null)}
        donations={donations}
      />

      <FindPantriesModal
        open={activeModal === "pantries"}
        onOpenChange={(val) => !val && setActiveModal(null)}
      />

      <EmergencyRescueModal
        open={activeModal === "emergency"}
        onOpenChange={(val) => !val && setActiveModal(null)}
      />
    </>
  );
}

// ----------------------------------------------------------------------
// Modal 1: Report a Pickup
// ----------------------------------------------------------------------
function ReportPickupModal({ open, onOpenChange, donations }) {
  const { user } = useAuth();
  const [selectedDonationId, setSelectedDonationId] = useState("");
  const [status, setStatus] = useState("in_transit");
  const [notes, setNotes] = useState("");
  const [temperature, setTemperature] = useState("65");
  const [vehicle, setVehicle] = useState("insulated_bike");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeDonations = donations.filter(
    (d) => d.status !== "delivered" && d.status !== "expired",
  );

  useEffect(() => {
    if (activeDonations.length > 0 && !selectedDonationId) {
      setSelectedDonationId(activeDonations[0].id);
    }
  }, [activeDonations, selectedDonationId]);

  const selectedDonation = donations.find((d) => d.id === selectedDonationId);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedDonationId) {
      toast.error("Please select a donation to report pickup");
      return;
    }

    setIsSubmitting(true);
    try {
      const statusLabel =
        status === "in_transit"
          ? "Picked up & in transit"
          : status === "delivered"
            ? "Delivered to community kitchen"
            : "Pickup status updated";

      const logNote = `Pickup report by ${user?.name || "Volunteer"}: Temp ${temperature}°C via ${vehicle}. ${
        notes ? `Notes: ${notes}` : ""
      }`;

      await donationStore.advance(
        selectedDonationId,
        status,
        `${statusLabel} (${temperature}°C)`,
        user?.name || "Volunteer",
      );

      toast.success("Pickup report submitted successfully!", {
        description: `${selectedDonation?.foodName || "Donation"} is now marked as ${status.replace("_", " ")}.`,
      });

      onOpenChange(false);
      setNotes("");
    } catch (err) {
      toast.error("Failed to submit pickup report", {
        description: err?.message || "Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Bike className="h-5 w-5" />
            <DialogTitle>Report a Food Pickup</DialogTitle>
          </div>
          <DialogDescription>
            Record food collection details, temperature verification, and transport status.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Select Active Donation */}
          <div className="space-y-1.5">
            <Label htmlFor="donation-select">Select Active Donation</Label>
            {activeDonations.length === 0 ? (
              <div className="rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground">
                No active pending pickups currently. You can log a new donation first.
              </div>
            ) : (
              <Select value={selectedDonationId} onValueChange={setSelectedDonationId}>
                <SelectTrigger id="donation-select">
                  <SelectValue placeholder="Choose donation..." />
                </SelectTrigger>
                <SelectContent>
                  {activeDonations.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      <span className="font-medium">{d.foodName}</span> ({d.quantityServings}{" "}
                      servings) - {d.donorName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {selectedDonation && (
            <div className="rounded-xl border bg-muted/30 p-3 text-xs space-y-1">
              <div className="flex justify-between font-medium">
                <span>Location: {selectedDonation.address}</span>
                <Badge variant="outline" className="capitalize">
                  {selectedDonation.status}
                </Badge>
              </div>
              <div className="text-muted-foreground">
                Prepared {relativeTime(selectedDonation.preparedAt)} · Category:{" "}
                {selectedDonation.category}
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {/* Status */}
            <div className="space-y-1.5">
              <Label htmlFor="pickup-status">Update Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id="pickup-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_transit">In Transit (Picked up)</SelectItem>
                  <SelectItem value="delivered">Delivered to Pantry</SelectItem>
                  <SelectItem value="accepted">Accepted by NGO</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Food Temperature Check */}
            <div className="space-y-1.5">
              <Label htmlFor="pickup-temp">Holding Temp (°C)</Label>
              <Input
                id="pickup-temp"
                type="number"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                placeholder="e.g. 65°C"
                required
              />
            </div>
          </div>

          {/* Transport Mode */}
          <div className="space-y-1.5">
            <Label htmlFor="transport-method">Transport Equipment</Label>
            <Select value={vehicle} onValueChange={setVehicle}>
              <SelectTrigger id="transport-method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="insulated_bike">Insulated Thermal Container (E-Bike)</SelectItem>
                <SelectItem value="refrigerated_van">Refrigerated Rescue Van</SelectItem>
                <SelectItem value="thermal_box">Thermal Hand Carrier</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="pickup-notes">Handover Notes (Optional)</Label>
            <Textarea
              id="pickup-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Cleanly sealed in 4 aluminum containers. Verified batch temperature."
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || activeDonations.length === 0}>
              {isSubmitting ? "Submitting..." : "Confirm Pickup Report"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ----------------------------------------------------------------------
// Modal 2: Find Nearby Pantries
// ----------------------------------------------------------------------
function FindPantriesModal({ open, onOpenChange }) {
  const [search, setSearch] = useState("");

  const filteredNgos = NGOS.filter(
    (n) =>
      n.name.toLowerCase().includes(search.toLowerCase()) ||
      n.address.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <Building2 className="h-5 w-5" />
            <DialogTitle>Find Nearby Food Pantries & NGOs</DialogTitle>
          </div>
          <DialogDescription>
            Search verified community kitchens, food distribution hubs, and shelters accepting
            surplus food.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search pantry by name or area (e.g. Indiranagar)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* List of Pantries */}
          <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
            {filteredNgos.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No pantries found matching "{search}".
              </div>
            ) : (
              filteredNgos.map((ngo, idx) => {
                const distanceKm = (1.2 + idx * 0.9).toFixed(1);
                const isHighDemand = ngo.demandScore > 0.7;

                return (
                  <div
                    key={ngo.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors hover:bg-accent/40"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-foreground">{ngo.name}</span>
                        {isHighDemand && (
                          <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                            High Demand
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-primary" /> {ngo.address} (
                          {distanceKm} km)
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> Open until 10 PM
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <span className="text-muted-foreground">
                          Capacity: {ngo.capacity} meals/day
                        </span>
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              ngo.demandScore > 0.8 ? "bg-emerald-500" : "bg-primary",
                            )}
                            style={{ width: `${Math.round(ngo.demandScore * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard?.writeText("+91 98765 43210");
                          toast.success("Phone number copied to clipboard", {
                            description: "+91 98765 43210 (Pantry Dispatch)",
                          });
                        }}
                      >
                        <Phone className="mr-1.5 h-3.5 w-3.5" /> Call
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          toast.info(`Navigation started to ${ngo.name}`, {
                            description: `Destination: ${ngo.address} (${distanceKm} km away)`,
                          });
                          onOpenChange(false);
                        }}
                      >
                        <Compass className="mr-1.5 h-3.5 w-3.5" /> Route
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ----------------------------------------------------------------------
// Modal 3: Request Emergency Rescue / Food Assistance
// ----------------------------------------------------------------------
function EmergencyRescueModal({ open, onOpenChange }) {
  const [servings, setServings] = useState("100");
  const [urgency, setUrgency] = useState("critical");
  const [location, setLocation] = useState("MG Road Community Center");
  const [contact, setContact] = useState("98765 12345");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("🚨 Emergency rescue alert broadcasted!", {
        description: `Nearby active volunteers & NGOs notified for ${servings} emergency meals at ${location}.`,
      });
      onOpenChange(false);
    }, 600);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2 text-destructive">
            <ShieldAlert className="h-5 w-5" />
            <DialogTitle>Broadcast Emergency Food Rescue Alert</DialogTitle>
          </div>
          <DialogDescription>
            Instantly alert all nearby rescue drivers and food banks for expiring bulk food or
            urgent community demand.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="emerg-servings">Estimated Servings</Label>
              <Input
                id="emerg-servings"
                type="number"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emerg-urgency">Urgency Level</Label>
              <Select value={urgency} onValueChange={setUrgency}>
                <SelectTrigger id="emerg-urgency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical (Must pick up &lt; 1 hour)</SelectItem>
                  <SelectItem value="high">High (Expires in 2 hours)</SelectItem>
                  <SelectItem value="medium">Standard Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="emerg-location">Pickup / Dispatch Address</Label>
            <Input
              id="emerg-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="emerg-contact">Emergency Contact Phone</Label>
            <Input
              id="emerg-contact"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="emerg-notes">Special Instructions</Label>
            <Textarea
              id="emerg-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Large hot buffet food, loading bay available behind main entrance."
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={isSubmitting}>
              {isSubmitting ? "Broadcasting..." : "Broadcast Rescue Alert"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
