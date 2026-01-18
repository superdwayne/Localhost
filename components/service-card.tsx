"use client"

import { useState } from "react"
import { ExternalLink, Skull, Settings, Star, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { ConfirmModal } from "@/components/confirm-modal"
import { CustomizePopover } from "@/components/customize-popover"
import { useKillProcess } from "@/lib/hooks/use-kill-process"
import { useToast } from "@/components/toast"
import { useSetProjectSetting, useFavorites, useToggleFavorite } from "@/lib/stores/ui-store"

interface ServiceCardProps {
  port: number
  process: string
  pid: number
  command?: string
  customName?: string
  customColor?: string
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

export function ServiceCard({
  port,
  process,
  pid,
  command,
  customName,
  customColor,
  className,
}: ServiceCardProps) {
  const [isKillModalOpen, setIsKillModalOpen] = useState(false)
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const killProcess = useKillProcess()
  const { showToast } = useToast()
  const setProjectSetting = useSetProjectSetting()
  const favorites = useFavorites()
  const toggleFavorite = useToggleFavorite()
  const isFavorite = favorites.includes(port)

  const accentColor = customColor || getDefaultColor(port)
  const displayName = customName || process

  const handleSaveSettings = (settings: { name?: string; color?: string }) => {
    setProjectSetting(port, settings)
  }

  const handleKill = async () => {
    try {
      await killProcess.mutateAsync(pid)
      showToast("success", `Process on port ${port} killed successfully`)
      setIsKillModalOpen(false)
    } catch (error) {
      showToast("error", error instanceof Error ? error.message : "Failed to kill process")
    }
  }

  return (
    <>
      <div
        className={cn(
          "relative overflow-hidden rounded-lg border border-border bg-card p-6",
          "transition-all duration-200 ease-out",
          "hover:scale-[1.02] hover:bg-card-hover",
          className
        )}
        style={{
          boxShadow: `0 4px 24px -4px ${accentColor}20, 0 0 0 1px ${accentColor}10`,
        }}
      >
        {/* Colored left border accent */}
        <div
          className="absolute left-0 top-0 h-full w-1"
          style={{ backgroundColor: accentColor }}
        />

        {/* Status indicator, favorite, and edit button */}
        <div className="absolute right-4 top-4 flex items-center gap-2">
          {/* Favorite toggle button */}
          <button
            onClick={() => toggleFavorite(port)}
            className={cn(
              "rounded p-1",
              "transition-colors hover:bg-card-hover",
              isFavorite
                ? "text-amber-400 hover:text-amber-300"
                : "text-muted-foreground hover:text-foreground"
            )}
            aria-label={isFavorite ? `Remove port ${port} from favorites` : `Add port ${port} to favorites`}
          >
            <Star className={cn("h-4 w-4", isFavorite && "fill-current")} />
          </button>
          {/* Edit button */}
          <div className="relative">
            <button
              onClick={() => setIsCustomizeOpen(!isCustomizeOpen)}
              className={cn(
                "rounded p-1 text-muted-foreground",
                "transition-colors hover:bg-card-hover hover:text-foreground",
                isCustomizeOpen && "bg-card-hover text-foreground"
              )}
              aria-label={`Customize port ${port}`}
            >
              <Settings className="h-4 w-4" />
            </button>
            <CustomizePopover
              isOpen={isCustomizeOpen}
              onClose={() => setIsCustomizeOpen(false)}
              port={port}
              currentName={customName}
              currentColor={customColor}
              onSave={handleSaveSettings}
            />
          </div>
          {/* Status indicator dot */}
          <span className="relative flex h-2.5 w-2.5">
            <span
              className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75"
              style={{ animationDuration: "2s" }}
            />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
          </span>
        </div>

        {/* Port number - large monospace */}
        <div
          className="mb-2 font-mono text-4xl font-bold tracking-tight"
          style={{ color: accentColor }}
        >
          :{port}
        </div>

        {/* Process/custom name */}
        <h3 className="mb-1 truncate text-lg font-semibold text-foreground">
          {displayName}
        </h3>

        {/* PID info */}
        <p className="font-mono text-sm text-muted-foreground">PID: {pid}</p>

        {/* Action buttons */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => window.open(`http://localhost:${port}`, "_blank")}
            className={cn(
              "flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white",
              "transition-colors hover:bg-primary/90",
              "active:scale-95"
            )}
            aria-label={`Open localhost:${port} in browser`}
          >
            <ExternalLink className="h-4 w-4" />
            Open
          </button>
          <button
            onClick={() => setIsKillModalOpen(true)}
            className={cn(
              "flex items-center gap-2 rounded-md bg-destructive px-3 py-1.5 text-sm font-medium text-white",
              "transition-colors hover:bg-destructive/90",
              "active:scale-95"
            )}
            aria-label={`Kill process on port ${port}`}
          >
            <Skull className="h-4 w-4" />
            Kill
          </button>
        </div>

        {/* Details toggle button */}
        <button
          onClick={() => setIsDetailsOpen(!isDetailsOpen)}
          className={cn(
            "mt-4 flex w-full items-center justify-center gap-1 py-1 text-sm text-muted-foreground",
            "transition-colors hover:text-foreground",
            "active:scale-95"
          )}
          aria-label={isDetailsOpen ? "Hide details" : "Show details"}
          aria-expanded={isDetailsOpen}
        >
          <span>{isDetailsOpen ? "Hide" : "Details"}</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              isDetailsOpen && "rotate-180"
            )}
          />
        </button>

        {/* Expandable details panel */}
        <div
          className={cn(
            "overflow-hidden transition-all duration-200 ease-out",
            isDetailsOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
          )}
        >
          <div className="mt-2 space-y-2 border-t border-border pt-3">
            <div>
              <span className="text-xs font-medium text-muted-foreground">
                Process
              </span>
              <p className="font-mono text-sm text-muted-foreground">{process}</p>
            </div>
            <div>
              <span className="text-xs font-medium text-muted-foreground">PID</span>
              <p className="font-mono text-sm text-muted-foreground">{pid}</p>
            </div>
            {command && (
              <div>
                <span className="text-xs font-medium text-muted-foreground">
                  Command
                </span>
                <p className="break-all font-mono text-sm text-muted-foreground">
                  {command}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={isKillModalOpen}
        onClose={() => setIsKillModalOpen(false)}
        onConfirm={handleKill}
        title="Kill Process"
        message={`Kill process on port ${port}?`}
        confirmLabel="Kill"
        cancelLabel="Cancel"
        isLoading={killProcess.isPending}
      />
    </>
  )
}
