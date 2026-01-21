"use client"

import { useState } from "react"
import { Star, ExternalLink, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { useFavorites, useAllProjectSettings } from "@/lib/stores/ui-store"
import { useSound } from "@/lib/hooks/use-sound"
import type { PortInfo } from "@/lib/ports"

interface FavoritesBarProps {
  activePorts: PortInfo[]
  className?: string
}

const COLORS = [
  { main: "#22d3ee", glow: "rgba(34, 211, 238, 0.4)" },
  { main: "#a78bfa", glow: "rgba(167, 139, 250, 0.4)" },
  { main: "#fb7185", glow: "rgba(251, 113, 133, 0.4)" },
  { main: "#fbbf24", glow: "rgba(251, 191, 36, 0.4)" },
  { main: "#34d399", glow: "rgba(52, 211, 153, 0.4)" },
  { main: "#60a5fa", glow: "rgba(96, 165, 250, 0.4)" },
]

function getColor(port: number, customColor?: string) {
  if (customColor) return { main: customColor, glow: `${customColor}66` }
  return COLORS[port % COLORS.length]
}

export function FavoritesBar({ activePorts, className }: FavoritesBarProps) {
  const favorites = useFavorites()
  const projectSettings = useAllProjectSettings()
  const { playSound } = useSound()
  const [isExpanded, setIsExpanded] = useState(false)

  const activePortSet = new Set(activePorts.map((p) => p.port))
  const activeFavorites = activePorts.filter((p) => favorites.includes(p.port))
  const inactiveFavorites = favorites.filter((port) => !activePortSet.has(port))

  if (favorites.length === 0) return null

  const hasSomeFavorites = activeFavorites.length > 0
  const allOffline = activeFavorites.length === 0 && favorites.length > 0

  return (
    <div className={cn("mb-8 animate-rise", className)}>
      {/* Collapsed header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          "w-full flex items-center justify-between p-4 rounded-2xl",
          "glass-card",
          "transition-all duration-300",
          "hover:bg-white/[0.04]",
          isExpanded && "rounded-b-none border-b-0"
        )}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <Star className="h-4 w-4 text-glow-amber fill-glow-amber" />
            {hasSomeFavorites && (
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-alive animate-pulse" />
            )}
          </div>
          <span className="text-sm font-medium text-light">Favorites</span>
          <span className="text-xs text-light-dim">
            {hasSomeFavorites
              ? `${activeFavorites.length} active`
              : allOffline
                ? `${favorites.length} saved`
                : "None saved"}
          </span>
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-light-dim transition-transform duration-300",
            isExpanded && "rotate-180"
          )}
        />
      </button>

      {/* Expanded content */}
      <div
        className={cn(
          "overflow-hidden transition-all duration-500 ease-out",
          isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="glass-card rounded-t-none border-t-0 p-4">
          {hasSomeFavorites || inactiveFavorites.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {activeFavorites.map((port) => {
                const settings = projectSettings[port.port]
                const colorSet = getColor(port.port, settings?.color)
                const name = settings?.name || port.process

                return (
                  <button
                    key={port.port}
                    onClick={() => {
                      playSound("click")
                      window.open(`http://localhost:${port.port}`, "_blank")
                    }}
                    className={cn(
                      "group flex items-center gap-3 px-4 py-3 rounded-xl",
                      "bg-white/[0.02] border border-white/[0.06]",
                      "transition-all duration-300",
                      "hover:bg-white/[0.06] hover:scale-[1.02]"
                    )}
                    style={{
                      boxShadow: `0 0 30px -15px ${colorSet.glow}`,
                    }}
                  >
                    {/* Status indicator */}
                    <div className="relative">
                      <span
                        className="flex h-2.5 w-2.5 rounded-full animate-breathe"
                        style={{ backgroundColor: colorSet.main }}
                      />
                    </div>

                    {/* Port info */}
                    <div className="text-left">
                      <p
                        className="text-lg font-bold tabular-nums"
                        style={{ color: colorSet.main }}
                      >
                        {port.port}
                      </p>
                      <p className="text-[10px] text-light-dim truncate max-w-24">
                        {name}
                      </p>
                    </div>

                    {/* Open icon */}
                    <ExternalLink className="h-3.5 w-3.5 text-light-dim opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                )
              })}

              {/* Inactive favorites */}
              {inactiveFavorites.map((port) => {
                const settings = projectSettings[port]
                const name = settings?.name || `${port}`

                return (
                  <div
                    key={port}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl",
                      "bg-white/[0.01] border border-white/[0.03]",
                      "opacity-40"
                    )}
                    title={`Port ${port} is not running`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-light-dim/30" />
                    <div className="text-left">
                      <p className="text-lg font-bold tabular-nums text-light-dim">{port}</p>
                      <p className="text-[10px] text-light-dim truncate max-w-24">{name}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-sm text-light-dim">
                Star a port to add it to favorites
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
