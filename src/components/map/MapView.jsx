import { useEffect, useState, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { motion } from "framer-motion";
import {
  Building2,
  ChefHat,
  Layers,
  MapPin,
  Bike,
  Sparkles,
  Filter,
  Maximize2,
  Grid,
} from "lucide-react";
import { MapSkeleton } from "@/components/common/SkeletonLoaders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const DEFAULT_ICON = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DEFAULT_ICON;

function createCustomMarkerIcon(kind) {
  const isPantry = kind === "ngo";
  const isDonor = kind === "donor";
  const bg = isPantry ? "#10b981" : isDonor ? "#f59e0b" : "#0284c7";

  const iconSvg = isPantry
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>`
    : isDonor
      ? `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13.87A8 8 0 0 1 12 4a8 8 0 0 1 6 9.87"/><path d="M12 18v-4"/><path d="M12 22v-1"/><path d="M18.8 17a10 10 0 0 0 .2-2"/></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m16 10-4 4-2-2"/></svg>`;

  return L.divIcon({
    className: "custom-leaflet-pin",
    html: `
      <div style="
        display:flex;align-items:center;justify-content:center;
        width:32px;height:32px;border-radius:9999px;
        background:${bg};
        border:3px solid white;
        box-shadow:0 6px 16px rgba(0,0,0,0.28);
        cursor:pointer;
        transition:transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      " class="hover:scale-110">
        ${iconSvg}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
}

function createClusterMarkerIcon(cluster) {
  const { count, pantries, requests } = cluster;

  let bgGradient = "linear-gradient(135deg, #0284c7 0%, #0d9488 100%)";
  if (pantries > 0 && requests === 0) {
    bgGradient = "linear-gradient(135deg, #059669 0%, #10b981 100%)";
  } else if (requests > 0 && pantries === 0) {
    bgGradient = "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)";
  } else if (pantries > 0 && requests > 0) {
    bgGradient = "linear-gradient(135deg, #059669 0%, #f59e0b 100%)";
  }

  const size = Math.min(52, 38 + count * 3);

  return L.divIcon({
    className: "custom-leaflet-cluster-pin",
    html: `
      <div style="
        display:flex;align-items:center;justify-content:center;
        width:${size}px;height:${size}px;border-radius:9999px;
        background:${bgGradient};
        border:3px solid white;
        box-shadow:0 8px 24px rgba(0,0,0,0.32);
        color:white;font-weight:700;font-size:13px;
        cursor:pointer;
        position:relative;
        transition:transform 0.2s ease-out;
      " class="hover:scale-110">
        <span style="display:flex;align-items:center;gap:2px;">
          ${count}
        </span>
        <div style="
          position:absolute;inset:-3px;border-radius:9999px;
          border:1.5px dashed rgba(255,255,255,0.7);
          pointer-events:none;
        "></div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

// Sub-component to capture zoom changes and provide flyTo actions
function MapEventsController({ onZoomChange }) {
  const map = useMapEvents({
    zoomend() {
      onZoomChange(map.getZoom(), map);
    },
    moveend() {
      onZoomChange(map.getZoom(), map);
    },
  });
  return null;
}

// Cluster Zoom Handler component inside popup
function ClusterZoomButton({ bounds, itemsCount }) {
  const map = useMap();
  return (
    <Button
      size="sm"
      className="w-full mt-2 text-xs h-8 bg-primary hover:bg-primary/90"
      onClick={() => {
        if (bounds) {
          map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
        }
      }}
    >
      <Maximize2 className="mr-1.5 h-3.5 w-3.5" />
      Expand {itemsCount} Pins
    </Button>
  );
}

export function MapView({
  center,
  markers = [],
  route,
  height = 380,
  zoom = 13,
  showFilterBar = true,
  initialFilter = "all",
}) {
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState(initialFilter); // 'all' | 'pantries' | 'requests'
  const [currentZoom, setCurrentZoom] = useState(zoom);
  const [enableClustering, setEnableClustering] = useState(true);

  useEffect(() => setMounted(true), []);

  // Filter markers based on layer selection
  const filteredMarkers = useMemo(() => {
    return markers.filter((m) => {
      if (filter === "pantries") return m.kind === "ngo";
      if (filter === "requests") return m.kind === "donor";
      return true;
    });
  }, [markers, filter]);

  // Perform clustering on filtered markers
  const { singleMarkers, clusterGroups } = useMemo(() => {
    if (!enableClustering || currentZoom >= 15 || filteredMarkers.length <= 1) {
      return { singleMarkers: filteredMarkers, clusterGroups: [] };
    }

    // Distance threshold in coordinates based on zoom
    const threshold = 0.32 / Math.pow(2, currentZoom - 8);

    const clusters = [];
    const visited = new Set();

    for (let i = 0; i < filteredMarkers.length; i++) {
      if (visited.has(filteredMarkers[i].id)) continue;

      const current = filteredMarkers[i];
      const group = [current];
      visited.add(current.id);

      for (let j = i + 1; j < filteredMarkers.length; j++) {
        if (visited.has(filteredMarkers[j].id)) continue;

        const candidate = filteredMarkers[j];
        const dist = Math.hypot(current.lat - candidate.lat, current.lng - candidate.lng);

        if (dist <= threshold) {
          group.push(candidate);
          visited.add(candidate.id);
        }
      }

      if (group.length > 1) {
        const avgLat = group.reduce((acc, m) => acc + m.lat, 0) / group.length;
        const avgLng = group.reduce((acc, m) => acc + m.lng, 0) / group.length;

        const pantries = group.filter((m) => m.kind === "ngo").length;
        const requests = group.filter((m) => m.kind === "donor").length;
        const couriers = group.filter((m) => m.kind === "volunteer").length;

        const lats = group.map((m) => m.lat);
        const lngs = group.map((m) => m.lng);
        const bounds = [
          [Math.min(...lats) - 0.003, Math.min(...lngs) - 0.003],
          [Math.max(...lats) + 0.003, Math.max(...lngs) + 0.003],
        ];

        clusters.push({
          id: `cluster-${i}-${group.length}`,
          lat: avgLat,
          lng: avgLng,
          count: group.length,
          items: group,
          pantries,
          requests,
          couriers,
          bounds,
          isGroup: true,
        });
      } else {
        clusters.push({
          id: current.id,
          isGroup: false,
          marker: current,
        });
      }
    }

    const singles = clusters.filter((c) => !c.isGroup).map((c) => c.marker);
    const groups = clusters.filter((c) => c.isGroup);

    return { singleMarkers: singles, clusterGroups: groups };
  }, [filteredMarkers, currentZoom, enableClustering]);

  if (!mounted || !markers) {
    return <MapSkeleton height={height} />;
  }

  const centerLL = [center.lat, center.lng];

  // Counts for layer badges
  const pantryCount = markers.filter((m) => m.kind === "ngo").length;
  const requestCount = markers.filter((m) => m.kind === "donor").length;
  const totalCount = markers.length;

  return (
    <div
      className="relative overflow-hidden rounded-2xl border bg-card shadow-sm"
      style={{ height }}
    >
      {/* Floating Interactive Map Control & Filter UI */}
      {showFilterBar && (
        <div className="absolute top-3 left-3 right-3 sm:right-auto z-[1000] flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-border/80 bg-background/90 p-1.5 shadow-lg backdrop-blur-md dark:bg-card/90">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="hidden sm:flex items-center px-2 text-xs font-semibold text-muted-foreground gap-1.5 border-r pr-2.5">
              <Filter className="h-3.5 w-3.5 text-primary" />
              <span>Map Layers</span>
            </div>

            {/* Filter Option 1: All */}
            <button
              onClick={() => setFilter("all")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                filter === "all"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>All</span>
              <span
                className={cn(
                  "ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold",
                  filter === "all"
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {totalCount}
              </span>
            </button>

            {/* Filter Option 2: Nearby Pantries */}
            <button
              onClick={() => setFilter("pantries")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                filter === "pantries"
                  ? "bg-emerald-600 text-white shadow-sm dark:bg-emerald-500"
                  : "text-muted-foreground hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400",
              )}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Nearby Pantries</span>
              <span
                className={cn(
                  "ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold",
                  filter === "pantries"
                    ? "bg-white/20 text-white"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                )}
              >
                {pantryCount}
              </span>
            </button>

            {/* Filter Option 3: Active Food Requests */}
            <button
              onClick={() => setFilter("requests")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                filter === "requests"
                  ? "bg-amber-500 text-white shadow-sm dark:bg-amber-600"
                  : "text-muted-foreground hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400",
              )}
            >
              <ChefHat className="h-3.5 w-3.5" />
              <span>Active Requests</span>
              <span
                className={cn(
                  "ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold",
                  filter === "requests"
                    ? "bg-white/20 text-white"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                )}
              >
                {requestCount}
              </span>
            </button>
          </div>

          {/* Clustering Toggle Switch */}
          <div className="flex items-center gap-2 pl-2 border-l border-border/80">
            <button
              type="button"
              onClick={() => setEnableClustering((prev) => !prev)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium transition-colors",
                enableClustering
                  ? "bg-primary/10 text-primary dark:bg-primary/20"
                  : "text-muted-foreground hover:bg-muted",
              )}
              title="Toggle automatic marker clustering"
            >
              <Grid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cluster</span>
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  enableClustering ? "bg-emerald-500" : "bg-muted-foreground/40",
                )}
              />
            </button>
          </div>
        </div>
      )}

      {/* Map Element */}
      <MapContainer
        center={centerLL}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <MapEventsController onZoomChange={(newZoom) => setCurrentZoom(newZoom)} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Render Single Markers */}
        {singleMarkers.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]} icon={createCustomMarkerIcon(m.kind)}>
            <Popup className="custom-leaflet-popup">
              <div className="p-1 space-y-1.5 min-w-[160px]">
                <div className="flex items-center justify-between gap-2 border-b pb-1">
                  <span className="font-bold text-sm text-foreground">{m.label}</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] uppercase font-semibold px-1.5 py-0",
                      m.kind === "ngo"
                        ? "border-emerald-500/30 text-emerald-600 bg-emerald-500/10"
                        : m.kind === "donor"
                          ? "border-amber-500/30 text-amber-600 bg-amber-500/10"
                          : "border-sky-500/30 text-sky-600 bg-sky-500/10",
                    )}
                  >
                    {m.kind === "ngo"
                      ? "Pantry / NGO"
                      : m.kind === "donor"
                        ? "Food Request"
                        : "Courier"}
                  </Badge>
                </div>

                {m.address && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0 text-primary" />
                    <span className="truncate">{m.address}</span>
                  </div>
                )}

                {m.servings && (
                  <div className="text-xs font-medium text-foreground">
                    Available:{" "}
                    <span className="text-amber-600 dark:text-amber-400">
                      {m.servings} servings
                    </span>
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Render Group Clusters */}
        {clusterGroups.map((cluster) => (
          <Marker
            key={cluster.id}
            position={[cluster.lat, cluster.lng]}
            icon={createClusterMarkerIcon(cluster)}
          >
            <Popup className="custom-leaflet-popup">
              <div className="p-1 space-y-2 min-w-[200px]">
                <div className="flex items-center justify-between gap-2 border-b pb-1">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-foreground">
                    <Grid className="h-4 w-4 text-primary" />
                    <span>Cluster ({cluster.count} Pins)</span>
                  </div>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-semibold">
                    Zoomed Out
                  </Badge>
                </div>

                <div className="space-y-1 text-xs">
                  {cluster.pantries > 0 && (
                    <div className="flex justify-between items-center text-emerald-600 dark:text-emerald-400 font-medium">
                      <span>• Food Pantries & NGOs</span>
                      <span>{cluster.pantries}</span>
                    </div>
                  )}
                  {cluster.requests > 0 && (
                    <div className="flex justify-between items-center text-amber-600 dark:text-amber-400 font-medium">
                      <span>• Surplus Food Requests</span>
                      <span>{cluster.requests}</span>
                    </div>
                  )}
                  {cluster.couriers > 0 && (
                    <div className="flex justify-between items-center text-sky-600 dark:text-sky-400 font-medium">
                      <span>• Active Couriers</span>
                      <span>{cluster.couriers}</span>
                    </div>
                  )}
                </div>

                {/* List items briefly */}
                <div className="max-h-24 overflow-y-auto space-y-1 rounded-lg border bg-muted/30 p-1.5 text-[11px]">
                  {cluster.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between truncate text-muted-foreground"
                    >
                      <span className="font-medium text-foreground truncate pr-1">
                        {item.label}
                      </span>
                      <span className="capitalize text-[10px]">
                        {item.kind === "ngo" ? "Pantry" : "Donation"}
                      </span>
                    </div>
                  ))}
                </div>

                <ClusterZoomButton bounds={cluster.bounds} itemsCount={cluster.count} />
              </div>
            </Popup>
          </Marker>
        ))}

        {route && route.length > 1 && (
          <Polyline
            positions={route.map((p) => [p.lat, p.lng])}
            pathOptions={{
              color: "oklch(0.55 0.15 155)",
              weight: 4,
              opacity: 0.8,
              dashArray: "8 6",
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
