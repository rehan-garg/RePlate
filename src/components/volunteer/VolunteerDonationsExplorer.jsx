import { useState, useMemo } from "react";
import {
  Search,
  Filter,
  MapPin,
  Bike,
  Clock,
  Flame,
  ArrowUpDown,
  RotateCcw,
  Sparkles,
  PackageCheck,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DonationCard } from "@/components/common/DonationCard";
import { EmptyState } from "@/components/common/EmptyState";
import { calculateDistanceKm, estimateTravelMinutes } from "@/utils/distance";
import { FOOD_CATEGORIES } from "@/constants";

export function VolunteerDonationsExplorer({
  donations = [],
  volunteerLocation = { lat: 12.9716, lng: 77.5946, name: "Koramangala Center" },
  onAcceptPickup,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRadius, setSelectedRadius] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedUrgency, setSelectedUrgency] = useState("all");
  const [selectedStorage, setSelectedStorage] = useState("all");
  const [sortBy, setSortBy] = useState("distance"); // 'distance', 'urgency', 'servings', 'newest'

  // Enhance donations with distance and estimated travel time relative to volunteer's current position
  const donationsWithDistance = useMemo(() => {
    return donations.map((d) => {
      const dist = calculateDistanceKm(volunteerLocation.lat, volunteerLocation.lng, d.lat, d.lng);
      const travelMins = estimateTravelMinutes(dist);
      return {
        ...d,
        distanceKm: dist,
        travelMins,
      };
    });
  }, [donations, volunteerLocation.lat, volunteerLocation.lng]);

  // Apply filtering and sorting
  const filteredDonations = useMemo(() => {
    let list = [...donationsWithDistance];

    // Search keyword
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (d) =>
          d.foodName?.toLowerCase().includes(q) ||
          d.donorName?.toLowerCase().includes(q) ||
          d.address?.toLowerCase().includes(q) ||
          d.category?.toLowerCase().includes(q),
      );
    }

    // Radius filter (in km)
    if (selectedRadius !== "all") {
      const maxRadius = parseFloat(selectedRadius);
      list = list.filter((d) => d.distanceKm <= maxRadius);
    }

    // Category filter
    if (selectedCategory !== "all") {
      list = list.filter((d) => d.category?.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Urgency filter
    if (selectedUrgency !== "all") {
      list = list.filter((d) => {
        const level = d.ai?.urgencyLevel || "medium";
        return level.toLowerCase() === selectedUrgency.toLowerCase();
      });
    }

    // Storage filter
    if (selectedStorage !== "all") {
      list = list.filter(
        (d) => d.storageCondition?.toLowerCase() === selectedStorage.toLowerCase(),
      );
    }

    // Sorting
    list.sort((a, b) => {
      if (sortBy === "distance") {
        return a.distanceKm - b.distanceKm;
      }
      if (sortBy === "urgency") {
        const scoreA = a.ai?.urgencyScore ?? 50;
        const scoreB = b.ai?.urgencyScore ?? 50;
        return scoreB - scoreA;
      }
      if (sortBy === "servings") {
        return (b.quantityServings || 0) - (a.quantityServings || 0);
      }
      if (sortBy === "newest") {
        return new Date(b.preparedAt || 0) - new Date(a.preparedAt || 0);
      }
      return 0;
    });

    return list;
  }, [
    donationsWithDistance,
    searchQuery,
    selectedRadius,
    selectedCategory,
    selectedUrgency,
    selectedStorage,
    sortBy,
  ]);

  const hasActiveFilters =
    searchQuery !== "" ||
    selectedRadius !== "all" ||
    selectedCategory !== "all" ||
    selectedUrgency !== "all" ||
    selectedStorage !== "all";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedRadius("all");
    setSelectedCategory("all");
    setSelectedUrgency("all");
    setSelectedStorage("all");
    setSortBy("distance");
  };

  return (
    <div className="space-y-6">
      {/* Location Bar Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm">Your Location</h3>
              <Badge
                variant="outline"
                className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
              >
                GPS Active
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {volunteerLocation.name} ({volunteerLocation.lat.toFixed(4)},{" "}
              {volunteerLocation.lng.toFixed(4)})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Bike className="h-4 w-4 text-primary" />
          <span>Showing pickups calculated from your live position</span>
        </div>
      </div>

      {/* Filter and Control Panel */}
      <div className="card-elevated p-5 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-primary" />
            <h2 className="font-semibold text-base">Filter Nearby Pickups</h2>
            <Badge variant="secondary" className="text-xs font-normal">
              {filteredDonations.length} available
            </Badge>
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="text-xs text-muted-foreground hover:text-foreground h-8"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Reset Filters
            </Button>
          )}
        </div>

        {/* Filter Inputs Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search Box */}
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search food, donor, address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-sm"
            />
          </div>

          {/* Distance Radius */}
          <div>
            <Select value={selectedRadius} onValueChange={setSelectedRadius}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Distance Radius" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">📍 Any Radius</SelectItem>
                <SelectItem value="2">Within 2 km</SelectItem>
                <SelectItem value="5">Within 5 km</SelectItem>
                <SelectItem value="10">Within 10 km</SelectItem>
                <SelectItem value="15">Within 15 km</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Category */}
          <div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Food Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">🍱 All Categories</SelectItem>
                {FOOD_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Sort By */}
          <div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="text-sm font-medium">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="distance">📍 Closest First</SelectItem>
                <SelectItem value="urgency">⚡ Highest Urgency</SelectItem>
                <SelectItem value="servings">🍲 Most Servings</SelectItem>
                <SelectItem value="newest">🕒 Newest Listed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Secondary Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-muted-foreground font-medium flex items-center gap-1">
            <Filter className="h-3 w-3" /> Quick Urgency:
          </span>
          {["all", "high", "medium", "low"].map((lvl) => (
            <Badge
              key={lvl}
              variant={selectedUrgency === lvl ? "default" : "outline"}
              className="cursor-pointer capitalize text-[11px] py-1 px-2.5"
              onClick={() => setSelectedUrgency(lvl)}
            >
              {lvl === "all" ? "All Levels" : `${lvl} Urgency`}
            </Badge>
          ))}

          <span className="text-muted-foreground font-medium flex items-center gap-1 ml-auto">
            Storage:
          </span>
          {["all", "refrigerated", "room_temp", "frozen"].map((st) => (
            <Badge
              key={st}
              variant={selectedStorage === st ? "secondary" : "outline"}
              className="cursor-pointer capitalize text-[11px] py-1 px-2.5"
              onClick={() => setSelectedStorage(st)}
            >
              {st === "all" ? "All Storage" : st.replace("_", " ")}
            </Badge>
          ))}
        </div>
      </div>

      {/* Donations List / Grid */}
      {filteredDonations.length === 0 ? (
        <EmptyState
          title="No food donations match your filter criteria"
          description={
            hasActiveFilters
              ? "Try adjusting your radius, category, or urgency filters to view more nearby pickups."
              : "All nearby food surplus has been accepted or rescued. Check back shortly!"
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear All Filters
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDonations.map((d) => (
            <div
              key={d.id}
              className="group flex flex-col justify-between rounded-xl border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="space-y-3">
                {/* Distance & Travel ETA Header */}
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-1 text-primary">
                    <MapPin className="h-3.5 w-3.5" />
                    {d.distanceKm} km away
                  </span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Bike className="h-3.5 w-3.5" />~{d.travelMins} mins ride
                  </span>
                </div>

                {/* Base Donation Card Rendering */}
                <DonationCard donation={d} />
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-3 border-t flex items-center justify-between gap-2">
                <div className="text-[11px] text-muted-foreground">
                  Est. Pickup Window:{" "}
                  <span className="font-medium text-foreground">Within 30m</span>
                </div>
                <Button
                  size="sm"
                  className="gap-1.5 font-medium"
                  onClick={() => onAcceptPickup && onAcceptPickup(d.id, d.travelMins)}
                >
                  <PackageCheck className="h-4 w-4" />
                  Accept Pickup
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
