"use client"

import { cn } from "@/lib/utils"
import { usePortsQuery } from "@/lib/hooks/use-ports"
import { ServiceCard } from "@/components/service-card"
import { SkeletonCard } from "@/components/skeleton-card"
import { ErrorState } from "@/components/error-state"
import { EmptyState } from "@/components/empty-state"
import { useAllProjectSettings } from "@/lib/stores/ui-store"

export function DashboardContent() {
  const { data: ports, isLoading, error, refetch } = usePortsQuery()
  const projectSettings = useAllProjectSettings()

  if (isLoading) {
    return (
      <div
        className={cn(
          "grid gap-4",
          "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        )}
      >
        {/* Show 4 skeleton cards while loading */}
        {[...Array(4)].map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : "Unknown error"}
        onRetry={() => refetch()}
      />
    )
  }

  if (!ports || ports.length === 0) {
    return <EmptyState />
  }

  return (
    <div
      className={cn(
        "grid gap-4",
        "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      )}
    >
      {ports.map((port) => {
        const settings = projectSettings[port.port]
        return (
          <ServiceCard
            key={port.port}
            port={port.port}
            process={port.process}
            pid={port.pid}
            customName={settings?.name}
            customColor={settings?.color}
          />
        )
      })}
    </div>
  )
}
