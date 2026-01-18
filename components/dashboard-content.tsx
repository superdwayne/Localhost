"use client"

import { useState, useMemo } from "react"
import { cn } from "@/lib/utils"
import { usePortsQuery } from "@/lib/hooks/use-ports"
import { ServiceCard } from "@/components/service-card"
import { SkeletonCard } from "@/components/skeleton-card"
import { ErrorState } from "@/components/error-state"
import { EmptyState } from "@/components/empty-state"
import { SearchInput } from "@/components/search-input"
import { FavoritesBar } from "@/components/favorites-bar"
import { useAllProjectSettings } from "@/lib/stores/ui-store"

export function DashboardContent() {
  const { data: ports, isLoading, error, refetch } = usePortsQuery()
  const projectSettings = useAllProjectSettings()
  const [filter, setFilter] = useState("")

  // Filter ports by port number or custom name
  const filteredPorts = useMemo(() => {
    if (!ports || !filter.trim()) return ports || []

    const searchTerm = filter.toLowerCase().trim()
    return ports.filter((port) => {
      const portStr = port.port.toString()
      const customName = projectSettings[port.port]?.name?.toLowerCase() || ""
      return portStr.includes(searchTerm) || customName.includes(searchTerm)
    })
  }, [ports, filter, projectSettings])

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

  const totalCount = ports.length
  const filteredCount = filteredPorts.length

  return (
    <div className="space-y-4">
      {/* Favorites quick-access bar */}
      <FavoritesBar activePorts={ports} />

      {/* Search and count header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <SearchInput
          value={filter}
          onChange={setFilter}
          className="sm:max-w-xs"
        />
        <span className="text-sm text-muted-foreground">
          Showing {filteredCount} of {totalCount} service{totalCount !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Service cards grid */}
      {filteredPorts.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No services match your filter
        </div>
      ) : (
        <div
          className={cn(
            "grid gap-4",
            "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          )}
        >
          {filteredPorts.map((port, index) => {
            const settings = projectSettings[port.port]
            // Stagger class cycles through 1-12 for delay
            const staggerClass = `stagger-${(index % 12) + 1}`
            return (
              <ServiceCard
                key={port.port}
                port={port.port}
                process={port.process}
                pid={port.pid}
                command={port.command}
                customName={settings?.name}
                customColor={settings?.color}
                className={cn("animate-fade-up", staggerClass)}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
