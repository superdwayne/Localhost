"use client"

import { cn } from "@/lib/utils"
import { useFavorites, useAllProjectSettings } from "@/lib/stores/ui-store"
import type { PortInfo } from "@/lib/ports"

interface FavoritesBarProps {
  activePorts: PortInfo[]
  className?: string
}

// Generate a default color based on port number
function getDefaultColor(port: number): string {
  const colors = [
    "#8b5cf6", // purple/primary
    "#06b6d4", // cyan/secondary
    "#f59e0b", // amber/accent
    "#22c55e", // green/success
    "#ec4899", // pink
    "#3b82f6", // blue
    "#f97316", // orange
    "#14b8a6", // teal
  ]
  return colors[port % colors.length]
}

export function FavoritesBar({ activePorts, className }: FavoritesBarProps) {
  const favorites = useFavorites()
  const projectSettings = useAllProjectSettings()

  // Get the set of active port numbers for quick lookup
  const activePortSet = new Set(activePorts.map((p) => p.port))

  if (favorites.length === 0) {
    return null
  }

  return (
    <div className={cn("space-y-2", className)}>
      <h2 className="text-sm font-medium text-muted-foreground">Favorites</h2>
      <div className="flex flex-wrap gap-2">
        {favorites.map((port) => {
          const isRunning = activePortSet.has(port)
          const settings = projectSettings[port]
          const displayName = settings?.name || `Port ${port}`
          const color = settings?.color || getDefaultColor(port)

          return (
            <button
              key={port}
              onClick={() => {
                if (isRunning) {
                  window.open(`http://localhost:${port}`, "_blank")
                }
              }}
              disabled={!isRunning}
              title={
                isRunning
                  ? `Open localhost:${port} in browser`
                  : `Port ${port} is not running`
              }
              className={cn(
                "group relative flex items-center gap-2 rounded-full px-3 py-1.5",
                "border border-border bg-card text-sm font-medium",
                "transition-all duration-200",
                isRunning
                  ? "hover:bg-card-hover hover:scale-105 active:scale-95 cursor-pointer"
                  : "opacity-50 cursor-not-allowed"
              )}
              style={{
                borderColor: isRunning ? `${color}40` : undefined,
              }}
            >
              {/* Status dot */}
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  isRunning ? "bg-success" : "bg-muted"
                )}
              />
              {/* Port/name label */}
              <span
                className={cn(
                  "font-mono",
                  isRunning ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {displayName}
              </span>
              {/* Port number if custom name exists */}
              {settings?.name && (
                <span className="text-muted-foreground">:{port}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
