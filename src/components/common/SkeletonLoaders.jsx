import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Skeleton loader for individual donation cards
 */
export function DonationCardSkeleton({ className }) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between overflow-hidden rounded-xl border bg-card p-5 shadow-xs transition-all",
        className,
      )}
    >
      <div className="space-y-4">
        {/* Header row: Badge and Status */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>

        {/* Title & Donor */}
        <div className="space-y-2">
          <Skeleton className="h-6 w-3/4 rounded-md" />
          <Skeleton className="h-4 w-1/2 rounded-md" />
        </div>

        {/* Key stats row */}
        <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted/50 p-2.5">
          <div className="space-y-1">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-4 w-14" />
          </div>
          <div className="space-y-1">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-4 w-12" />
          </div>
          <div className="space-y-1">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>

        {/* Urgency Progress bar placeholder */}
        <div className="space-y-1.5 pt-1">
          <div className="flex justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
      </div>

      {/* Footer Action button */}
      <div className="mt-5 pt-3 border-t border-border/50">
        <Skeleton className="h-9 w-full rounded-md" />
      </div>
    </div>
  );
}

/**
 * Grid of donation card skeletons
 */
export function DonationListSkeleton({ count = 3, className }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <DonationCardSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * Skeleton for Leaflet / interactive maps
 */
export function MapSkeleton({ height = 360, className }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border bg-card/60 p-4 shadow-xs",
        className,
      )}
      style={{ height }}
    >
      {/* Map grid background pattern animation */}
      <div className="absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] opacity-40 animate-pulse" />

      {/* Mock Map Controls top-right */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5">
        <Skeleton className="h-8 w-8 rounded-md" />
        <Skeleton className="h-8 w-8 rounded-md" />
      </div>

      {/* Mock Map Legend bottom-left */}
      <div className="absolute bottom-4 left-4 z-10 flex items-center gap-3 rounded-lg border bg-background/90 px-3 py-2 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-3 w-3 rounded-full" />
          <Skeleton className="h-3 w-12" />
        </div>
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-3 w-3 rounded-full" />
          <Skeleton className="h-3 w-10" />
        </div>
      </div>

      {/* Mock Pins scattering in center */}
      <div className="absolute top-1/3 left-1/4 z-10 flex flex-col items-center">
        <Skeleton className="h-6 w-6 rounded-full ring-4 ring-primary/20" />
        <Skeleton className="mt-1 h-3 w-14 rounded-full" />
      </div>

      <div className="absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
        <Skeleton className="h-8 w-8 rounded-full ring-4 ring-amber-500/20" />
        <Skeleton className="mt-1 h-3 w-20 rounded-full" />
      </div>

      <div className="absolute bottom-1/3 right-1/4 z-10 flex flex-col items-center">
        <Skeleton className="h-6 w-6 rounded-full ring-4 ring-blue-500/20" />
        <Skeleton className="mt-1 h-3 w-16 rounded-full" />
      </div>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="flex items-center gap-2 rounded-full border bg-background/80 px-4 py-2 text-xs font-medium text-muted-foreground shadow-xs">
          <span className="h-2 w-2 rounded-full bg-primary animate-ping" />
          Loading map markers…
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton loader for Stat Cards
 */
export function StatCardSkeleton({ className }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-xl border bg-card p-5 shadow-xs",
        className,
      )}
    >
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-24 rounded-md" />
        <Skeleton className="h-8 w-16 rounded-md" />
        <Skeleton className="h-3 w-20 rounded-md" />
      </div>
      <Skeleton className="h-10 w-10 rounded-xl" />
    </div>
  );
}

/**
 * Grid of Stat Cards
 */
export function StatGridSkeleton({ count = 4, className }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <StatCardSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * Skeleton loader for Analytics / Recharts Area/Bar charts
 */
export function AnalyticsChartSkeleton({ height = 250, className }) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-xl border bg-card p-6 shadow-xs",
        className,
      )}
    >
      <div className="flex items-center justify-between pb-4">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3.5 w-60" />
        </div>
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>

      <div className="flex items-end gap-3 pt-6" style={{ height }}>
        {[40, 65, 30, 85, 55, 90, 70, 45, 80, 60, 75, 50].map((h, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
            <Skeleton
              className="w-full rounded-t-md transition-all duration-300"
              style={{ height: `${h}%` }}
            />
            <Skeleton className="h-3 w-full rounded-xs opacity-60" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton loader for Tables
 */
export function TableSkeleton({ rows = 5, cols = 4, className }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border bg-card shadow-xs", className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b bg-muted/40 px-6 py-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>

      {/* Table rows */}
      <div className="divide-y divide-border/60">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex items-center gap-4 px-6 py-4">
            <Skeleton className="h-9 w-9 rounded-full shrink-0" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/4" />
            </div>
            {Array.from({ length: cols - 1 }).map((_, c) => (
              <Skeleton key={c} className="h-4 w-16 hidden sm:block" />
            ))}
            <Skeleton className="h-8 w-16 rounded-md shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Queue Item Skeleton for sidebars
 */
export function QueueItemSkeleton({ className }) {
  return (
    <div className={cn("rounded-lg border bg-card p-3 space-y-3", className)}>
      <div className="flex items-center justify-between">
        <div className="space-y-1.5 flex-1 pr-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <div className="space-y-1 text-right shrink-0">
          <Skeleton className="h-4 w-8 ml-auto" />
          <Skeleton className="h-2.5 w-10 ml-auto" />
        </div>
      </div>
      <Skeleton className="h-8 w-full rounded-md" />
    </div>
  );
}

/**
 * Detailed Donation View Skeleton
 */
export function DonationDetailSkeleton({ className }) {
  return (
    <div className={cn("space-y-8", className)}>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-10 w-32 rounded-md" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border bg-card p-6 space-y-6">
            <div className="flex justify-between items-center">
              <Skeleton className="h-6 w-28 rounded-full" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-muted/40">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-1">
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="h-5 w-20" />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-16 w-full rounded-md" />
            </div>
          </div>

          <MapSkeleton height={300} />
        </div>

        {/* Sidebar Status/Timeline */}
        <div className="space-y-6">
          <div className="rounded-xl border bg-card p-6 space-y-4">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3.5 w-48" />
            <div className="space-y-3 pt-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="h-4 w-4 rounded-full shrink-0" />
                  <div className="space-y-1 flex-1">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Full Page Dashboard Skeleton
 */
export function PageSkeleton({ className }) {
  return (
    <div className={cn("space-y-8 animate-in fade-in-50 duration-300", className)}>
      {/* Header */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>

      {/* Stats */}
      <StatGridSkeleton />

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MapSkeleton height={360} />
        </div>
        <div className="rounded-xl border bg-card p-6 space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-3.5 w-48" />
          <div className="space-y-3 pt-2">
            <QueueItemSkeleton />
            <QueueItemSkeleton />
          </div>
        </div>
      </div>

      {/* Content List */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-44" />
        <DonationListSkeleton count={3} />
      </div>
    </div>
  );
}
