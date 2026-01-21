"use client"

import { useState, useEffect, useRef } from "react"
import { ExternalLink, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useKillProcess } from "@/lib/hooks/use-kill-process"
import { useToast } from "@/components/toast"
import { useSound } from "@/lib/hooks/use-sound"
import { useUptime } from "@/lib/hooks/use-uptime"
import { useRecordPortSeen } from "@/lib/stores/ui-store"

interface ArtPieceProps {
  port: number
  process: string
  pid: number
  index: number
  total: number
  customName?: string
  customColor?: string
  onKill?: () => void
}

const PALETTES = [
  ["#ff6b6b", "#feca57", "#48dbfb"],
  ["#ff9ff3", "#54a0ff", "#5f27cd"],
  ["#00d2d3", "#ff9f43", "#ee5a24"],
  ["#c44569", "#f8b500", "#25CCF7"],
  ["#6c5ce7", "#fd79a8", "#00b894"],
  ["#22d3ee", "#a78bfa", "#fb7185"],
  ["#fbbf24", "#34d399", "#60a5fa"],
  ["#f472b6", "#fb923c", "#c084fc"],
  ["#2dd4bf", "#818cf8", "#fb7185"],
  ["#a78bfa", "#22d3ee", "#34d399"],
]

export function ArtPiece({
  port,
  process,
  pid,
  index,
  total,
  customName,
  customColor,
  onKill,
}: ArtPieceProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const pieceRef = useRef<HTMLDivElement>(null)
  const killProcess = useKillProcess()
  const { showToast } = useToast()
  const { playSound } = useSound()
  const recordPortSeen = useRecordPortSeen()
  const uptime = useUptime(port)

  useEffect(() => {
    recordPortSeen(port)
  }, [port, recordPortSeen])

  const hash = (port * 7919) % 1000
  const palette = PALETTES[hash % PALETTES.length]
  const primaryColor = customColor || palette[0]
  const displayName = customName || process

  // Calculate position for organic placement
  const angle = (index / total) * Math.PI * 2
  const radius = 25 + (index % 3) * 10
  const offsetX = Math.cos(angle) * radius
  const offsetY = Math.sin(angle) * radius

  const handleKill = async () => {
    try {
      await killProcess.mutateAsync(pid)
      playSound("success")
      showToast("success", `${displayName} dissolved`)
      onKill?.()
    } catch (error) {
      playSound("error")
      showToast("error", "Failed to terminate")
    }
  }

  return (
    <>
      {/* The Art Piece */}
      <div
        ref={pieceRef}
        onClick={() => setIsExpanded(true)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          "group cursor-pointer",
          "transition-all duration-1000 ease-out"
        )}
        style={{
          transform: `translate(${offsetX}%, ${offsetY}%)`,
        }}
      >
        {/* Abstract shape container */}
        <div className="relative">
          {/* Glow layer */}
          <div
            className={cn(
              "absolute inset-0 blur-3xl transition-opacity duration-1000",
              isHovered ? "opacity-60" : "opacity-20"
            )}
            style={{ backgroundColor: primaryColor }}
          />

          {/* Main form - organic blob shape */}
          <div
            className={cn(
              "relative overflow-hidden",
              "transition-all duration-700 ease-out",
              isHovered ? "scale-105" : "scale-100"
            )}
            style={{
              width: "280px",
              height: "360px",
              borderRadius: "60% 40% 50% 50% / 40% 50% 50% 60%",
              background: `linear-gradient(135deg, ${primaryColor}15 0%, transparent 50%, ${palette[1]}10 100%)`,
              border: `1px solid ${primaryColor}20`,
              backdropFilter: "blur(40px)",
            }}
          >
            {/* Inner content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
              {/* Port number as art */}
              <div
                className={cn(
                  "font-light tracking-tighter transition-all duration-700",
                  isHovered ? "scale-110" : "scale-100"
                )}
                style={{
                  fontSize: "5rem",
                  lineHeight: 1,
                  color: primaryColor,
                  textShadow: `0 0 60px ${primaryColor}40`,
                }}
              >
                {port}
              </div>

              {/* Name */}
              <div
                className={cn(
                  "mt-4 text-sm tracking-[0.3em] uppercase transition-all duration-500",
                  isHovered ? "opacity-100" : "opacity-60"
                )}
                style={{ color: primaryColor }}
              >
                {displayName}
              </div>

              {/* Uptime as subtle detail */}
              {uptime && (
                <div className="mt-6 text-xs text-white/30 font-mono">
                  {uptime.formatted}
                </div>
              )}
            </div>

            {/* Decorative elements */}
            <div
              className="absolute top-6 right-6 w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: primaryColor }}
            />
            <div
              className="absolute bottom-8 left-8 w-12 h-px"
              style={{ backgroundColor: `${primaryColor}40` }}
            />
          </div>

          {/* Floating accent shapes */}
          <div
            className={cn(
              "absolute -top-4 -right-4 w-8 h-8 rounded-full blur-sm",
              "transition-all duration-700",
              isHovered ? "scale-150 opacity-60" : "scale-100 opacity-30"
            )}
            style={{ backgroundColor: palette[1] }}
          />
          <div
            className={cn(
              "absolute -bottom-2 -left-2 w-6 h-6 rounded-full blur-sm",
              "transition-all duration-700 delay-100",
              isHovered ? "scale-150 opacity-60" : "scale-100 opacity-30"
            )}
            style={{ backgroundColor: palette[2] }}
          />
        </div>
      </div>

      {/* Expanded view - Full screen artwork */}
      {isExpanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          onClick={() => setIsExpanded(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" />

          {/* Content */}
          <div
            className="relative z-10 flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Giant port number */}
            <div
              className="font-extralight tracking-tighter animate-text-reveal"
              style={{
                fontSize: "clamp(8rem, 25vw, 20rem)",
                lineHeight: 0.9,
                color: primaryColor,
                textShadow: `0 0 120px ${primaryColor}30`,
              }}
            >
              {port}
            </div>

            {/* Process name */}
            <div
              className="mt-8 text-xl tracking-[0.5em] uppercase animate-text-reveal"
              style={{ color: primaryColor, animationDelay: "0.1s" }}
            >
              {displayName}
            </div>

            {/* Details */}
            <div
              className="mt-12 flex items-center gap-12 text-white/40 text-sm animate-text-reveal"
              style={{ animationDelay: "0.2s" }}
            >
              <span className="font-mono">PID {pid}</span>
              {uptime && <span className="font-mono">{uptime.formatted}</span>}
            </div>

            {/* Actions */}
            <div
              className="mt-16 flex items-center gap-6 animate-text-reveal"
              style={{ animationDelay: "0.3s" }}
            >
              <button
                onClick={() => window.open(`http://localhost:${port}`, "_blank")}
                className={cn(
                  "flex items-center gap-3 px-8 py-4 rounded-full",
                  "text-sm tracking-wider uppercase",
                  "transition-all duration-300",
                  "hover:scale-105"
                )}
                style={{
                  backgroundColor: `${primaryColor}15`,
                  color: primaryColor,
                  border: `1px solid ${primaryColor}30`,
                }}
              >
                <ExternalLink className="w-4 h-4" />
                Visit
              </button>

              <button
                onClick={handleKill}
                disabled={killProcess.isPending}
                className={cn(
                  "flex items-center gap-3 px-8 py-4 rounded-full",
                  "text-sm tracking-wider uppercase text-white/40",
                  "bg-white/5 border border-white/10",
                  "transition-all duration-300",
                  "hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30"
                )}
              >
                <X className="w-4 h-4" />
                {killProcess.isPending ? "Dissolving..." : "End"}
              </button>
            </div>

            {/* Close hint */}
            <div className="mt-24 text-white/20 text-xs tracking-widest uppercase">
              Click anywhere to close
            </div>
          </div>

          {/* Decorative corners */}
          <div
            className="absolute top-12 left-12 w-24 h-24 border-l border-t opacity-20"
            style={{ borderColor: primaryColor }}
          />
          <div
            className="absolute bottom-12 right-12 w-24 h-24 border-r border-b opacity-20"
            style={{ borderColor: primaryColor }}
          />
        </div>
      )}
    </>
  )
}
