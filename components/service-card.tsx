"use client"

import { useState, useEffect, useRef } from "react"
import { ExternalLink, Square, Settings, Star, ChevronDown, Copy, Check, Clock, Zap, Layout, Server, Database, Wrench, Box, Terminal } from "lucide-react"
import { cn } from "@/lib/utils"
import { ConfirmModal } from "@/components/confirm-modal"
import { CustomizePopover } from "@/components/customize-popover"
import { useKillProcess } from "@/lib/hooks/use-kill-process"
import { useToast } from "@/components/toast"
import { useSetProjectSetting, useFavorites, useToggleFavorite, useRecordPortSeen } from "@/lib/stores/ui-store"
import { useSound } from "@/lib/hooks/use-sound"
import { useUptime } from "@/lib/hooks/use-uptime"
import type { ServiceCategory } from "@/lib/ports-client"

interface ServiceCardProps {
  port: number
  process: string
  pid: number
  command?: string
  customName?: string
  customColor?: string
  serviceCategory?: ServiceCategory
  detectedType?: string
  compact?: boolean // For grouped display
  className?: string
}

// Category display configuration
const CATEGORY_CONFIG: Record<ServiceCategory, { label: string; color: string; Icon: typeof Layout }> = {
  frontend: { label: 'Frontend', color: '#22d3ee', Icon: Layout },
  backend: { label: 'Backend', color: '#a78bfa', Icon: Server },
  database: { label: 'Database', color: '#fbbf24', Icon: Database },
  tool: { label: 'Tool', color: '#34d399', Icon: Wrench },
  ssh: { label: 'SSH', color: '#8b5cf6', Icon: Terminal },
  other: { label: 'Other', color: '#71717a', Icon: Box },
}

// Bioluminescent color palette
const COLORS = [
  { main: "#22d3ee", glow: "rgba(34, 211, 238, 0.4)" },   // cyan
  { main: "#a78bfa", glow: "rgba(167, 139, 250, 0.4)" }, // violet
  { main: "#fb7185", glow: "rgba(251, 113, 133, 0.4)" }, // rose
  { main: "#fbbf24", glow: "rgba(251, 191, 36, 0.4)" },  // amber
  { main: "#34d399", glow: "rgba(52, 211, 153, 0.4)" },  // emerald
  { main: "#60a5fa", glow: "rgba(96, 165, 250, 0.4)" },  // blue
  { main: "#f472b6", glow: "rgba(244, 114, 182, 0.4)" }, // pink
  { main: "#fb923c", glow: "rgba(251, 146, 60, 0.4)" },  // orange
  { main: "#c084fc", glow: "rgba(192, 132, 252, 0.4)" }, // light purple
  { main: "#2dd4bf", glow: "rgba(45, 212, 191, 0.4)" },  // teal
]

function getDefaultColor(port: number) {
  // Better distribution for consecutive ports
  const hash = (port * 7919) % 1000 // 7919 is a prime
  return COLORS[hash % COLORS.length]
}

export function ServiceCard({
  port,
  process,
  pid,
  command,
  customName,
  customColor,
  serviceCategory = 'other',
  detectedType,
  compact = false,
  className,
}: ServiceCardProps) {
  const categoryConfig = CATEGORY_CONFIG[serviceCategory]
  const CategoryIcon = categoryConfig.Icon
  const [isKillModalOpen, setIsKillModalOpen] = useState(false)
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [isFavoriteAnimating, setIsFavoriteAnimating] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const cardRef = useRef<HTMLDivElement>(null)
  const killProcess = useKillProcess()
  const { showToast } = useToast()
  const { playSound } = useSound()
  const setProjectSetting = useSetProjectSetting()
  const favorites = useFavorites()
  const toggleFavorite = useToggleFavorite()
  const recordPortSeen = useRecordPortSeen()
  const isFavorite = favorites.includes(port)

  useEffect(() => {
    recordPortSeen(port)
  }, [port, recordPortSeen])

  const uptime = useUptime(port)
  const colorSet = customColor
    ? { main: customColor, glow: `${customColor}66` }
    : getDefaultColor(port)
  const displayName = customName || process

  // Track mouse for spotlight effect
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
  }

  const handleSaveSettings = (settings: { name?: string; color?: string }) => {
    setProjectSetting(port, settings)
  }

  const handleToggleFavorite = () => {
    setIsFavoriteAnimating(true)
    toggleFavorite(port)
    playSound("favorite")
    setTimeout(() => setIsFavoriteAnimating(false), 300)
  }

  const handleCopy = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedField(field)
    playSound("click")
    setTimeout(() => setCopiedField(null), 2000)
  }

  const handleKill = async () => {
    try {
      await killProcess.mutateAsync(pid)
      playSound("success")
      showToast("success", `Port ${port} freed up`)
      setIsKillModalOpen(false)
    } catch (error) {
      playSound("error")
      showToast("error", error instanceof Error ? error.message : "Failed to terminate process")
    }
  }

  return (
    <>
      <div
        ref={cardRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onMouseMove={handleMouseMove}
        className={cn(
          "group relative overflow-hidden",
          "rounded-2xl", // More refined, less bubbly
          "glass-card",
          "transition-all duration-500 ease-out",
          "hover:translate-y-[-2px]", // Subtle lift, not scale
          className
        )}
        style={{
          // Gallery-appropriate shadows - subtle, not glowy
          boxShadow: isHovered
            ? `0 20px 40px -15px rgba(0,0,0,0.4), 0 0 0 1px ${colorSet.main}15`
            : `0 8px 24px -12px rgba(0,0,0,0.3)`,
        }}
      >
        {/* Subtle hover highlight - gallery appropriate */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `linear-gradient(135deg, ${colorSet.main}08 0%, transparent 60%)`,
          }}
        />

        {/* Inner content */}
        <div className={cn("relative", compact ? "p-4" : "p-6")}>
          {/* Top row - Status & Actions */}
          <div className={cn("flex items-start justify-between", compact ? "mb-4" : "mb-8")}>
            {/* Living status indicator + Category badge */}
            <div className="flex items-center gap-3">
              <div className="relative">
                {/* Outer pulse rings */}
                <span
                  className="absolute inset-0 rounded-full animate-ring-pulse"
                  style={{ backgroundColor: colorSet.main }}
                />
                <span
                  className="absolute inset-0 rounded-full animate-ring-pulse"
                  style={{ backgroundColor: colorSet.main, animationDelay: "1s" }}
                />
                {/* Core */}
                <span
                  className="relative flex h-3 w-3 rounded-full animate-breathe"
                  style={{ backgroundColor: colorSet.main, boxShadow: `0 0 20px ${colorSet.glow}` }}
                />
              </div>
              
              {/* Category badge */}
              <div 
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-medium"
                style={{ 
                  backgroundColor: `${categoryConfig.color}15`,
                  color: categoryConfig.color,
                  border: `1px solid ${categoryConfig.color}30`
                }}
              >
                <CategoryIcon className="h-3 w-3" />
                <span>{categoryConfig.label}</span>
              </div>
              
              {uptime && !compact && (
                <div className="flex items-center gap-1.5 text-light-muted">
                  <Clock className="h-3 w-3" />
                  <span className="font-mono text-xs tabular-nums">{uptime.formatted}</span>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div
              className={cn(
                "flex items-center gap-1 transition-all duration-300",
                isHovered || isCustomizeOpen ? "opacity-100 translate-x-0" : "opacity-0 translate-x-2"
              )}
            >
              <button
                onClick={handleToggleFavorite}
                className={cn(
                  "rounded-xl p-2.5 transition-all duration-300",
                  "hover:bg-white/10",
                  isFavorite ? "text-glow-amber" : "text-light-muted hover:text-light",
                  isFavoriteAnimating && "animate-scale-in"
                )}
                aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
              >
                <Star className={cn("h-4 w-4", isFavorite && "fill-current")} />
              </button>
              <div className="relative">
                <button
                  onClick={() => setIsCustomizeOpen(!isCustomizeOpen)}
                  className={cn(
                    "rounded-xl p-2.5 text-light-muted transition-all duration-300",
                    "hover:bg-white/10 hover:text-light",
                    isCustomizeOpen && "bg-white/10 text-light"
                  )}
                  aria-label="Customize"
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
            </div>
          </div>

          {/* Port number - Dramatic display */}
          <div className={cn("relative", compact ? "mb-3" : "mb-6")}>
            {/* Background glow */}
            <div
              className="absolute inset-0 blur-3xl opacity-30"
              style={{ backgroundColor: colorSet.main }}
            />
            <div
              className={cn(
                "relative font-bold tracking-tighter cursor-default select-none animate-text-reveal",
                compact ? "text-5xl" : "text-7xl sm:text-8xl"
              )}
              style={{
                color: colorSet.main,
                textShadow: `0 0 80px ${colorSet.glow}, 0 0 120px ${colorSet.glow}`,
              }}
            >
              {port}
            </div>
          </div>

          {/* Process name */}
          <div className={cn(compact ? "mb-4" : "mb-8")}>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="h-4 w-4 text-light-dim" />
              <h3 className={cn("font-semibold text-light truncate", compact ? "text-base" : "text-xl")}>
                {displayName}
              </h3>
            </div>
            {detectedType && (
              <p className="text-[10px] uppercase tracking-[0.15em] text-light-muted mb-1">
                {detectedType}
              </p>
            )}
            <p className="text-[10px] uppercase tracking-[0.2em] text-light-dim">
              PID {pid}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.open(`http://localhost:${port}`, "_blank")}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 rounded-2xl py-4 text-sm font-medium",
                "bg-white/[0.03] border border-white/[0.06]",
                "transition-all duration-300",
                "hover:bg-white/[0.08] hover:border-white/[0.1]",
                "active:scale-[0.98]"
              )}
              style={{
                boxShadow: isHovered ? `0 0 30px -10px ${colorSet.glow}` : "none",
              }}
              aria-label={`Open localhost:${port}`}
            >
              <ExternalLink className="h-4 w-4" />
              <span>Open in Browser</span>
            </button>
            <button
              onClick={() => setIsKillModalOpen(true)}
              className={cn(
                "flex items-center justify-center rounded-2xl p-4",
                "text-danger/70",
                "bg-danger/[0.05] border border-danger/[0.1]",
                "transition-all duration-300",
                "hover:bg-danger/[0.1] hover:text-danger",
                "active:scale-[0.98]"
              )}
              aria-label="Stop process"
            >
              <Square className="h-4 w-4 fill-current" />
            </button>
          </div>

          {/* Details toggle - hidden in compact mode */}
          {!compact && (
            <button
              onClick={() => setIsDetailsOpen(!isDetailsOpen)}
              className={cn(
                "mt-6 flex w-full items-center justify-center gap-2 py-3",
                "text-[11px] text-light-dim uppercase tracking-[0.15em]",
                "transition-all duration-300 hover:text-light-muted",
                "border-t border-glass-border"
              )}
              aria-expanded={isDetailsOpen}
            >
              <span>{isDetailsOpen ? "Hide details" : "Show details"}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-500",
                  isDetailsOpen && "rotate-180"
                )}
              />
            </button>
          )}

          {/* Expandable details - hidden in compact mode */}
          {!compact && (
            <div
              className={cn(
                "overflow-hidden transition-all duration-500 ease-out",
                isDetailsOpen ? "max-h-72 opacity-100" : "max-h-0 opacity-0"
              )}
            >
              <div className="pt-4 space-y-4">
                {/* Process */}
                <div className="group/item flex items-start justify-between gap-3 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-light-dim mb-1.5">Process</p>
                    <p className="font-mono text-sm text-light-muted truncate">{process}</p>
                  </div>
                  <button
                    onClick={() => handleCopy(process, "process")}
                    className="shrink-0 p-2 text-light-dim opacity-0 transition-all hover:text-light group-hover/item:opacity-100 rounded-lg hover:bg-white/10"
                  >
                    {copiedField === "process" ? <Check className="h-3.5 w-3.5 text-alive" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {/* PID */}
                <div className="group/item flex items-start justify-between gap-3 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-light-dim mb-1.5">PID</p>
                    <p className="font-mono text-sm text-light-muted">{pid}</p>
                  </div>
                  <button
                    onClick={() => handleCopy(pid.toString(), "pid")}
                    className="shrink-0 p-2 text-light-dim opacity-0 transition-all hover:text-light group-hover/item:opacity-100 rounded-lg hover:bg-white/10"
                  >
                    {copiedField === "pid" ? <Check className="h-3.5 w-3.5 text-alive" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {/* Command */}
                {command && (
                  <div className="group/item flex items-start justify-between gap-3 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="text-[9px] uppercase tracking-[0.2em] text-light-dim mb-1.5">Command</p>
                      <p className="font-mono text-sm text-light-muted break-all line-clamp-2">{command}</p>
                    </div>
                    <button
                      onClick={() => handleCopy(command, "command")}
                      className="shrink-0 p-2 text-light-dim opacity-0 transition-all hover:text-light group-hover/item:opacity-100 rounded-lg hover:bg-white/10"
                    >
                      {copiedField === "command" ? <Check className="h-3.5 w-3.5 text-alive" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={isKillModalOpen}
        onClose={() => setIsKillModalOpen(false)}
        onConfirm={handleKill}
        title="End this process?"
        message={`This will terminate the process running on port ${port}.`}
        processName={displayName}
        confirmLabel="Terminate"
        cancelLabel="Keep Running"
        isLoading={killProcess.isPending}
      />
    </>
  )
}
