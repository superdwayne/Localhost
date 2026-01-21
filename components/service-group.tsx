"use client"

import { useState } from "react"
import { ChevronDown, Layers, FolderOpen, Layout, Server, Database, Wrench, Box, Terminal } from "lucide-react"
import { cn } from "@/lib/utils"
import { ServiceCard } from "@/components/service-card"
import { useAllProjectSettings } from "@/lib/stores/ui-store"
import type { ProjectGroup, ServiceCategory } from "@/lib/ports-client"

interface ServiceGroupProps {
  group: ProjectGroup
  className?: string
}

// Category icons
const CATEGORY_ICONS: Record<ServiceCategory, typeof Layout> = {
  frontend: Layout,
  backend: Server,
  database: Database,
  tool: Wrench,
  ssh: Terminal,
  other: Box,
}

// Category colors
const CATEGORY_COLORS: Record<ServiceCategory, string> = {
  frontend: '#22d3ee',
  backend: '#a78bfa',
  database: '#fbbf24',
  tool: '#34d399',
  ssh: '#8b5cf6',
  other: '#71717a',
}

export function ServiceGroup({ group, className }: ServiceGroupProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const projectSettings = useAllProjectSettings()
  
  // Create a gradient based on the categories in this group
  const gradientColors = group.categories.map(cat => CATEGORY_COLORS[cat])
  const gradientStyle = gradientColors.length > 1
    ? `linear-gradient(135deg, ${gradientColors.map((c, i) => `${c}20 ${(i / (gradientColors.length - 1)) * 100}%`).join(', ')})`
    : `${gradientColors[0]}15`

  return (
    <div
      className={cn(
        "relative rounded-3xl overflow-hidden",
        "border border-glass-border",
        "transition-all duration-500",
        className
      )}
      style={{
        background: gradientStyle,
      }}
    >
      {/* Connection lines between services */}
      {isExpanded && group.services.length > 1 && (
        <div className="absolute inset-0 pointer-events-none">
          <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.3 }}>
            <defs>
              <linearGradient id={`gradient-${group.projectName}`} x1="0%" y1="0%" x2="100%" y2="0%">
                {gradientColors.map((color, i) => (
                  <stop
                    key={i}
                    offset={`${(i / Math.max(gradientColors.length - 1, 1)) * 100}%`}
                    stopColor={color}
                  />
                ))}
              </linearGradient>
            </defs>
          </svg>
        </div>
      )}

      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          "w-full flex items-center justify-between gap-4 p-4",
          "transition-all duration-300",
          "hover:bg-white/[0.02]"
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-white/[0.05]">
            {group.hasMultipleCategories ? (
              <Layers className="h-5 w-5 text-light-muted" />
            ) : (
              <FolderOpen className="h-5 w-5 text-light-muted" />
            )}
          </div>
          
          <div className="min-w-0 text-left">
            <h3 className="text-lg font-semibold text-light truncate">
              {group.projectName}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              {/* Category pills */}
              {group.categories.map((category) => {
                const Icon = CATEGORY_ICONS[category]
                const color = CATEGORY_COLORS[category]
                return (
                  <div
                    key={category}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-medium"
                    style={{
                      backgroundColor: `${color}20`,
                      color: color,
                    }}
                  >
                    <Icon className="h-2.5 w-2.5" />
                    <span>{category}</span>
                  </div>
                )
              })}
              <span className="text-[10px] text-light-dim">
                {group.services.length} service{group.services.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick port list when collapsed */}
          {!isExpanded && (
            <div className="hidden sm:flex items-center gap-2">
              {group.services.slice(0, 3).map((service) => {
                const color = CATEGORY_COLORS[service.serviceCategory || 'other']
                return (
                  <span
                    key={service.port}
                    className="font-mono text-sm font-medium px-2 py-1 rounded-lg"
                    style={{
                      color: color,
                      backgroundColor: `${color}15`,
                    }}
                  >
                    :{service.port}
                  </span>
                )
              })}
              {group.services.length > 3 && (
                <span className="text-xs text-light-dim">
                  +{group.services.length - 3} more
                </span>
              )}
            </div>
          )}
          
          <ChevronDown
            className={cn(
              "h-5 w-5 text-light-dim transition-transform duration-300",
              isExpanded && "rotate-180"
            )}
          />
        </div>
      </button>

      {/* Expanded content */}
      <div
        className={cn(
          "overflow-hidden transition-all duration-500 ease-out",
          isExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="px-4 pb-4">
          {/* Working directory */}
          {group.workingDirectory && (
            <div className="mb-4 px-3 py-2 rounded-xl bg-black/20 text-xs font-mono text-light-dim truncate">
              {group.workingDirectory}
            </div>
          )}

          {/* Service cards in a responsive grid */}
          <div
            className={cn(
              "grid gap-4",
              group.services.length === 2 ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
            )}
          >
            {group.services.map((service, index) => {
              const settings = projectSettings[service.port]
              return (
                <ServiceCard
                  key={service.port}
                  port={service.port}
                  process={service.process}
                  pid={service.pid}
                  command={service.command}
                  customName={settings?.name}
                  customColor={settings?.color}
                  serviceCategory={service.serviceCategory}
                  detectedType={service.detectedType}
                  compact={true}
                  className={cn("animate-rise", `stagger-${(index % 3) + 1}`)}
                />
              )
            })}
          </div>
        </div>
      </div>

      {/* Visual connection indicator when group has frontend + backend */}
      {group.hasMultipleCategories && (
        <div className="absolute top-4 right-4">
          <div
            className="px-2 py-1 rounded-full text-[9px] uppercase tracking-wider font-medium bg-white/[0.1] text-light-muted"
          >
            Full Stack
          </div>
        </div>
      )}
    </div>
  )
}
