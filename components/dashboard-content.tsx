"use client"

import { useState, useMemo } from "react"
import { cn } from "@/lib/utils"
import { Layout, Server, Database, Wrench, Box, Layers, Grid3X3, Terminal } from "lucide-react"
import { usePortsQuery } from "@/lib/hooks/use-ports"
import { useSSHQuery } from "@/lib/hooks/use-ssh"
import { ServiceCard } from "@/components/service-card"
import { ServiceGroup } from "@/components/service-group"
import { SSHCard } from "@/components/ssh-card"
import { SkeletonCard } from "@/components/skeleton-card"
import { ErrorState } from "@/components/error-state"
import { EmptyState } from "@/components/empty-state"
import { SearchInput } from "@/components/search-input"
import { FavoritesBar } from "@/components/favorites-bar"
import { PortConstellation } from "@/components/port-constellation"
import { useAllProjectSettings } from "@/lib/stores/ui-store"
import { groupPortsByProject, type ServiceCategory } from "@/lib/ports-client"

// Category filter configuration
const CATEGORY_FILTERS: { id: ServiceCategory | 'all' | 'ssh'; label: string; Icon: typeof Layout; color: string }[] = [
  { id: 'all', label: 'All', Icon: Grid3X3, color: '#ffffff' },
  { id: 'frontend', label: 'Frontend', Icon: Layout, color: '#22d3ee' },
  { id: 'backend', label: 'Backend', Icon: Server, color: '#a78bfa' },
  { id: 'database', label: 'Database', Icon: Database, color: '#fbbf24' },
  { id: 'tool', label: 'Tools', Icon: Wrench, color: '#34d399' },
  { id: 'ssh', label: 'SSH', Icon: Terminal, color: '#8b5cf6' },
  { id: 'other', label: 'Other', Icon: Box, color: '#71717a' },
]

export function DashboardContent() {
  const { data: ports, isLoading, error, refetch } = usePortsQuery()
  const { data: sshConnections, isLoading: sshLoading } = useSSHQuery()
  const projectSettings = useAllProjectSettings()
  const [filter, setFilter] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<ServiceCategory | 'all' | 'ssh'>('all')
  const [viewMode, setViewMode] = useState<'grouped' | 'flat'>('grouped')

  // Filter ports by search term and category
  const filteredPorts = useMemo(() => {
    if (!ports) return []
    
    // If SSH filter is active, don't show ports
    if (categoryFilter === 'ssh') return []

    let result = ports

    // Apply category filter
    if (categoryFilter !== 'all') {
      result = result.filter((port) => port.serviceCategory === categoryFilter)
    }

    // Apply search filter
    if (filter.trim()) {
      const searchTerm = filter.toLowerCase().trim()
      result = result.filter((port) => {
        const portStr = port.port.toString()
        const customName = projectSettings[port.port]?.name?.toLowerCase() || ""
        const detectedName = port.detectedName?.toLowerCase() || ""
        const projectName = port.projectName?.toLowerCase() || ""
        return (
          portStr.includes(searchTerm) ||
          customName.includes(searchTerm) ||
          detectedName.includes(searchTerm) ||
          projectName.includes(searchTerm)
        )
      })
    }

    return result
  }, [ports, filter, categoryFilter, projectSettings])

  // Filter SSH connections
  const filteredSSH = useMemo(() => {
    if (!sshConnections) return []
    
    // If a non-SSH category filter is active (not 'all' or 'ssh'), don't show SSH
    if (categoryFilter !== 'all' && categoryFilter !== 'ssh') return []

    let result = sshConnections

    // Apply search filter
    if (filter.trim()) {
      const searchTerm = filter.toLowerCase().trim()
      result = result.filter((conn) => {
        const host = conn.remoteHost?.toLowerCase() || ""
        const user = conn.remoteUser?.toLowerCase() || ""
        const command = conn.command?.toLowerCase() || ""
        return (
          host.includes(searchTerm) ||
          user.includes(searchTerm) ||
          command.includes(searchTerm)
        )
      })
    }

    return result
  }, [sshConnections, filter, categoryFilter])

  // Group ports by project
  const { groups, ungrouped } = useMemo(() => {
    return groupPortsByProject(filteredPorts)
  }, [filteredPorts])

  // Count services by category (for filter badges)
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 }
    
    // Count ports
    if (ports) {
      counts.all += ports.length
      for (const port of ports) {
        const cat = port.serviceCategory || 'other'
        counts[cat] = (counts[cat] || 0) + 1
      }
    }
    
    // Count SSH connections
    if (sshConnections) {
      counts.all += sshConnections.length
      counts.ssh = sshConnections.length
    }
    
    return counts
  }, [ports, sshConnections])

  if (isLoading && sshLoading) {
    return (
      <div
        className={cn(
          "grid gap-6",
          "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
        )}
      >
        {[...Array(3)].map((_, i) => (
          <SkeletonCard key={i} className={`stagger-${i + 1}`} />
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

  const portsCount = ports?.length || 0
  const sshCount = sshConnections?.length || 0
  
  if (portsCount === 0 && sshCount === 0) {
    return <EmptyState />
  }

  const totalCount = portsCount + sshCount
  const filteredCount = filteredPorts.length + filteredSSH.length

  return (
    <div className="space-y-10">
      {/* Port constellation visualization */}
      {totalCount > 1 && (
        <div className="relative h-64 w-full rounded-3xl glass-card overflow-hidden mb-8 animate-rise">
          <PortConstellation ports={ports?.map(p => p.port) || []} />
          <div className="absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-4 right-4 text-center">
            <p className="text-[10px] uppercase tracking-[0.2em] text-light-dim">
              {totalCount} active connection{totalCount !== 1 ? "s" : ""}
              {sshCount > 0 && ` · ${sshCount} SSH`}
            </p>
          </div>
        </div>
      )}

      {/* Favorites */}
      <FavoritesBar activePorts={ports || []} />

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 animate-rise">
        {CATEGORY_FILTERS.map(({ id, label, Icon, color }) => {
          const count = categoryCounts[id] || 0
          const isActive = categoryFilter === id
          
          // Don't show categories with no services (except 'all')
          if (count === 0 && id !== 'all') return null

          return (
            <button
              key={id}
              onClick={() => setCategoryFilter(id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-medium",
                "transition-all duration-300",
                "border",
                isActive
                  ? "bg-white/[0.1] border-white/20"
                  : "bg-white/[0.02] border-white/[0.05] hover:bg-white/[0.05] hover:border-white/10"
              )}
              style={{
                color: isActive ? color : undefined,
              }}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {count > 0 && (
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded-full text-[10px] font-semibold",
                    isActive ? "bg-white/20" : "bg-white/[0.05]"
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Search header + View toggle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 flex-1">
          <SearchInput
            value={filter}
            onChange={setFilter}
            className="sm:max-w-sm flex-1"
          />
          
          {/* View mode toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.05]">
            <button
              onClick={() => setViewMode('grouped')}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                viewMode === 'grouped'
                  ? "bg-white/10 text-light"
                  : "text-light-dim hover:text-light-muted"
              )}
              title="Grouped view"
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Grouped</span>
            </button>
            <button
              onClick={() => setViewMode('flat')}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                viewMode === 'flat'
                  ? "bg-white/10 text-light"
                  : "text-light-dim hover:text-light-muted"
              )}
              title="Flat view"
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Flat</span>
            </button>
          </div>
        </div>
        
        <p className="text-[10px] uppercase tracking-[0.2em] text-light-dim">
          {filter || categoryFilter !== 'all' ? (
            <>
              Showing {filteredCount} of {totalCount}
            </>
          ) : (
            <>
              {totalCount} Active Server{totalCount !== 1 ? "s" : ""}
            </>
          )}
        </p>
      </div>

      {/* Content */}
      {filteredPorts.length === 0 && filteredSSH.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-light-muted mb-2">
            {filter ? (
              <>No services match &ldquo;{filter}&rdquo;</>
            ) : (
              <>No {categoryFilter !== 'all' ? categoryFilter : ''} services running</>
            )}
          </p>
          <button
            onClick={() => {
              setFilter("")
              setCategoryFilter('all')
            }}
            className="text-sm text-glow-cyan hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : viewMode === 'grouped' ? (
        /* Grouped view */
        <div className="space-y-6">
          {/* Project groups */}
          {groups.map((group, index) => (
            <ServiceGroup
              key={group.workingDirectory || group.projectName}
              group={group}
              className={cn("animate-rise", `stagger-${(index % 3) + 1}`)}
            />
          ))}

          {/* Ungrouped services */}
          {ungrouped.length > 0 && (
            <>
              {groups.length > 0 && (
                <div className="flex items-center gap-4 py-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                  <span className="text-[10px] uppercase tracking-[0.2em] text-light-dim">
                    Individual Services
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                </div>
              )}
              <div
                className={cn(
                  "grid gap-6",
                  "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                )}
              >
                {ungrouped.map((port, index) => {
                  const settings = projectSettings[port.port]
                  return (
                    <ServiceCard
                      key={port.port}
                      port={port.port}
                      process={port.process}
                      pid={port.pid}
                      command={port.command}
                      customName={settings?.name}
                      customColor={settings?.color}
                      serviceCategory={port.serviceCategory}
                      detectedType={port.detectedType}
                      className={cn("animate-rise", `stagger-${(index % 6) + 1}`)}
                    />
                  )
                })}
              </div>
            </>
          )}

          {/* SSH Connections */}
          {filteredSSH.length > 0 && (
            <>
              {(groups.length > 0 || ungrouped.length > 0) && (
                <div className="flex items-center gap-4 py-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#8b5cf6]/30 to-transparent" />
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#8b5cf6]">
                    SSH Connections
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#8b5cf6]/30 to-transparent" />
                </div>
              )}
              <div
                className={cn(
                  "grid gap-6",
                  "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                )}
              >
                {filteredSSH.map((connection, index) => (
                  <SSHCard
                    key={connection.pid}
                    connection={connection}
                    index={index}
                    className={cn("animate-rise", `stagger-${(index % 6) + 1}`)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        /* Flat view */
        <div
          className={cn(
            "grid gap-6",
            "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
          )}
        >
          {filteredPorts.map((port, index) => {
            const settings = projectSettings[port.port]
            return (
              <ServiceCard
                key={port.port}
                port={port.port}
                process={port.process}
                pid={port.pid}
                command={port.command}
                customName={settings?.name}
                customColor={settings?.color}
                serviceCategory={port.serviceCategory}
                detectedType={port.detectedType}
                className={cn("animate-rise", `stagger-${(index % 6) + 1}`)}
              />
            )
          })}
          {filteredSSH.map((connection, index) => (
            <SSHCard
              key={`ssh-${connection.pid}`}
              connection={connection}
              index={filteredPorts.length + index}
              className={cn("animate-rise", `stagger-${((filteredPorts.length + index) % 6) + 1}`)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
