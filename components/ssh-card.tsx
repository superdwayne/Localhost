"use client"

import { useState, useEffect } from "react"
import { Terminal, Unplug, ChevronDown, Copy, Check, Clock, ArrowRight, ArrowLeft, Network } from "lucide-react"
import { cn } from "@/lib/utils"
import { ConfirmModal } from "@/components/confirm-modal"
import { useDisconnectSSH } from "@/lib/hooks/use-ssh"
import { useToast } from "@/components/toast"
import { useSound } from "@/lib/hooks/use-sound"
import type { SSHConnection, SSHTunnel } from "@/lib/ssh"

interface SSHCardProps {
  connection: SSHConnection
  index?: number
  className?: string
}

// Renaissance & classical art - same as localhost connections, all from Unsplash for reliability
const SSH_ART_IMAGES = [
  "https://images.unsplash.com/photo-1549289524-06cf8837ace5?w=800&q=80", // Museum classical art
  "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=800&q=80", // Renaissance portrait
  "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80", // Classical gallery
  "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=800&q=80", // Art museum piece
  "https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?w=800&q=80", // Dark renaissance mood
  "https://images.unsplash.com/photo-1580136579312-94651dfd596d?w=800&q=80", // Classical sculpture
  "https://images.unsplash.com/photo-1541367777708-7905fe3296c0?w=800&q=80", // Baroque painting
  "https://images.unsplash.com/photo-1574182245530-967d9b3831af?w=800&q=80", // Museum painting
  "https://images.unsplash.com/photo-1551913902-c92207136625?w=800&q=80", // Classical art detail
  "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=800&q=80", // Renaissance figure
  "https://images.unsplash.com/photo-1576767031995-19a978057e0a?w=800&q=80", // Classical painting
  "https://images.unsplash.com/photo-1573152958734-1922c188fba3?w=800&q=80", // Museum interior
  "https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?w=800&q=80", // Statue
  "https://images.unsplash.com/photo-1579762795188-aa33d23f899f?w=800&q=80", // Floral classical
  "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80", // Classical architecture
  "https://images.unsplash.com/photo-1572947650440-e8a97ef053b2?w=800&q=80", // Dark art
  "https://images.unsplash.com/photo-1533154683836-84ea7a0bc310?w=800&q=80", // Marble detail
  "https://images.unsplash.com/photo-1515405299443-f71bb404097a?w=800&q=80", // Museum hallway
  "https://images.unsplash.com/photo-1580136608260-42d1c4aa0151?w=800&q=80", // David statue
  "https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?w=800&q=80", // Renaissance art detail
  "https://images.unsplash.com/photo-1578301978018-3005759f48f7?w=800&q=80", // Creation detail
  "https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?w=800&q=80", // Abstract classic
  "https://images.unsplash.com/photo-1577720643272-265f09367456?w=800&q=80", // Sistine detail
  "https://images.unsplash.com/photo-1578926310425-85990554d82c?w=800&q=80", // Ornate ceiling
  "https://images.unsplash.com/photo-1578301821027-2d33e1d2445e?w=800&q=80", // Classical portrait
  "https://images.unsplash.com/photo-1579762593175-20227f2cf0bf?w=800&q=80", // Museum sculpture
  "https://images.unsplash.com/photo-1581337204873-ef36aa186caa?w=800&q=80", // Classical arch
  "https://images.unsplash.com/photo-1582201942988-13e60e4556ee?w=800&q=80", // Museum lighting
  "https://images.unsplash.com/photo-1586884835848-5ca555209e4a?w=800&q=80", // Dark classic
  "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=800&q=80", // Classical bust
  "https://images.unsplash.com/photo-1601887389937-0b02c26b602c?w=800&q=80", // Ancient statue
]

function getSSHArtImage(pid: number, index: number, fallbackOffset: number = 0): string {
  const hash = (pid * 1337) ^ ((index || 0) * 7331)
  const seed = (Math.abs(hash) + fallbackOffset) % SSH_ART_IMAGES.length
  return SSH_ART_IMAGES[seed]
}

// SSH uses neutral/warm tones to let the art shine
const SSH_COLOR = {
  main: "#c9a962", // Gold accent like the port cards
  accent: "#e0d5c0", // Warm light
  glow: "rgba(201, 169, 98, 0.4)",
}

export function SSHCard({ connection, index = 0, className }: SSHCardProps) {
  const [isDisconnectModalOpen, setIsDisconnectModalOpen] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageFallbackIndex, setImageFallbackIndex] = useState(0)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const disconnectSSH = useDisconnectSSH()
  const { showToast } = useToast()
  const { playSound } = useSound()

  // Live uptime counter
  const [liveUptime, setLiveUptime] = useState(connection.uptime || "0s")

  useEffect(() => {
    if (!connection.startTime) return

    const updateUptime = () => {
      const start = new Date(connection.startTime!).getTime()
      const now = Date.now()
      const diffMs = now - start

      const seconds = Math.floor(diffMs / 1000)
      const minutes = Math.floor(seconds / 60)
      const hours = Math.floor(minutes / 60)
      const days = Math.floor(hours / 24)

      if (days > 0) {
        setLiveUptime(`${days}d ${hours % 24}h`)
      } else if (hours > 0) {
        setLiveUptime(`${hours}h ${minutes % 60}m`)
      } else if (minutes > 0) {
        setLiveUptime(`${minutes}m ${seconds % 60}s`)
      } else {
        setLiveUptime(`${seconds}s`)
      }
    }

    updateUptime()
    const interval = setInterval(updateUptime, 1000)
    return () => clearInterval(interval)
  }, [connection.startTime])

  // Display name: user@host
  const displayName = connection.remoteUser
    ? `${connection.remoteUser}@${connection.remoteHost}`
    : connection.remoteHost

  const artImage = getSSHArtImage(connection.pid, index, imageFallbackIndex)
  const tunnelCount = connection.tunnels.length

  const handleImageError = () => {
    // Try next image in array, up to 5 attempts
    if (imageFallbackIndex < 5) {
      setImageFallbackIndex(prev => prev + 1)
      setImageLoaded(false)
    }
  }

  const handleCopy = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedField(field)
    playSound("click")
    setTimeout(() => setCopiedField(null), 2000)
  }

  const handleDisconnect = async () => {
    try {
      await disconnectSSH.mutateAsync(connection.pid)
      playSound("success")
      showToast("success", `Disconnected from ${connection.remoteHost}`)
      setIsDisconnectModalOpen(false)
    } catch (error) {
      playSound("error")
      showToast("error", error instanceof Error ? error.message : "Failed to disconnect")
    }
  }

  return (
    <>
      <article
        className={cn("animate-in group", `delay-${(index % 5) + 1}`, className)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => { setIsHovered(false); setShowDetails(false) }}
      >
        {/* The Artwork - Full bleed image with cool cyberpunk color grade */}
        <div className="block">
          <div className="aspect-[4/5] relative overflow-hidden rounded-2xl bg-stone-900">
            {/* Art Image */}
            <img
              src={artImage}
              alt={displayName}
              onLoad={() => setImageLoaded(true)}
              onError={handleImageError}
              className={cn(
                "absolute inset-0 w-full h-full object-cover",
                "transition-all duration-700 ease-out",
                imageLoaded ? "opacity-100" : "opacity-0",
                isHovered && "scale-105"
              )}
            />

            {/* Fallback gradient background if image fails */}
            <div
              className={cn(
                "absolute inset-0",
                imageLoaded ? "opacity-0" : "opacity-100"
              )}
              style={{
                background: 'linear-gradient(135deg, #2a2418 0%, #1a1510 50%, #0f0d0a 100%)'
              }}
            />

            {/* Warm sepia overlay - renaissance painting feel */}
            <div
              className="absolute inset-0 mix-blend-multiply opacity-25"
              style={{ background: 'linear-gradient(to bottom, #2a2418 0%, #1a1510 100%)' }}
            />

            {/* Gradient overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/20" />

            {/* SSH badge - top left */}
            <div
              className="absolute top-6 left-6 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] uppercase tracking-wider font-medium backdrop-blur-md"
              style={{
                backgroundColor: `${SSH_COLOR.main}20`,
                color: SSH_COLOR.main,
                border: `1px solid ${SSH_COLOR.main}40`,
              }}
            >
              <Terminal className="h-3 w-3" />
              <span>SSH</span>
            </div>

            {/* Tunnel badge if any - next to SSH badge */}
            {tunnelCount > 0 && (
              <div
                className="absolute top-6 left-24 flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-medium backdrop-blur-md"
                style={{
                  backgroundColor: 'rgba(201, 169, 98, 0.15)',
                  color: '#c9a962',
                  border: '1px solid rgba(201, 169, 98, 0.3)',
                }}
              >
                <Network className="h-3 w-3" />
                {tunnelCount}
              </div>
            )}

            {/* Live indicator - top right */}
            <div className="absolute top-6 right-6 flex items-center gap-2">
              <div className="relative">
                <span
                  className="absolute inset-0 rounded-full animate-ping opacity-50"
                  style={{ backgroundColor: SSH_COLOR.main, animationDuration: '2s' }}
                />
                <span
                  className="relative block w-2 h-2 rounded-full"
                  style={{ backgroundColor: SSH_COLOR.main }}
                />
              </div>
              <span className="text-[10px] uppercase tracking-widest" style={{ color: SSH_COLOR.main }}>
                Connected
              </span>
            </div>

            {/* Disconnect button */}
            <button
              onClick={(e) => { e.preventDefault(); setIsDisconnectModalOpen(true) }}
              disabled={disconnectSSH.isPending}
              className={cn(
                "absolute top-16 right-6",
                "p-2 rounded-xl backdrop-blur-md",
                "text-stone-300 hover:text-red-400",
                "bg-black/30 hover:bg-red-500/20",
                "border border-white/10 hover:border-red-500/30",
                "transition-all duration-200",
                "active:scale-95",
                "opacity-0 group-hover:opacity-100"
              )}
              title="Disconnect"
            >
              <Unplug className="h-4 w-4" />
            </button>

            {/* Bottom content */}
            <div className="absolute bottom-0 left-0 right-0 p-6">
              {/* Host name - large display */}
              <h3
                className="text-2xl font-light tracking-tight mb-1"
                style={{
                  fontFamily: 'var(--font-serif), Georgia, serif',
                  color: '#f0e6d3',
                  textShadow: '0 2px 20px rgba(0,0,0,0.8)',
                }}
              >
                {connection.remoteHost}
              </h3>

              {/* User and IP */}
              <div className="flex items-center gap-3 text-sm" style={{ color: 'rgba(240, 230, 211, 0.7)' }}>
                {connection.remoteUser && (
                  <span className="font-mono">{connection.remoteUser}</span>
                )}
                {connection.remoteIp && (
                  <>
                    <span className="text-stone-500">•</span>
                    <span className="font-mono text-xs">{connection.remoteIp}</span>
                  </>
                )}
              </div>

              {/* Uptime */}
              <div className="flex items-center gap-2 mt-3 text-xs" style={{ color: SSH_COLOR.accent }}>
                <Clock className="h-3.5 w-3.5" />
                <span>{liveUptime}</span>
                <span className="text-stone-500 ml-2">PID {connection.pid}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Museum label - below the artwork */}
        <div className="mt-4 px-1">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p
                className="text-sm truncate"
                style={{
                  fontFamily: 'var(--font-serif), Georgia, serif',
                  color: 'rgba(255,255,255,0.9)',
                }}
              >
                {displayName}
              </p>
              <p className="text-xs text-stone-500 mt-0.5">
                Remote Connection
              </p>
            </div>

            {/* Expand details */}
            <button
              onClick={() => setShowDetails(!showDetails)}
              className={cn(
                "p-1.5 rounded-lg transition-all duration-200",
                "text-stone-500 hover:text-stone-300",
                "hover:bg-white/5",
                showDetails && "bg-white/5 text-stone-300"
              )}
            >
              <ChevronDown className={cn(
                "h-4 w-4 transition-transform duration-300",
                showDetails && "rotate-180"
              )} />
            </button>
          </div>

          {/* Expandable details panel */}
          <div className={cn(
            "overflow-hidden transition-all duration-300",
            showDetails ? "max-h-96 opacity-100 mt-4" : "max-h-0 opacity-0"
          )}>
            <div className="space-y-4 p-4 rounded-xl bg-white/[0.02] border border-white/5">
              {/* Tunnels section */}
              {tunnelCount > 0 && (
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-stone-500 mb-2">
                    Port Forwards
                  </p>
                  <div className="space-y-2">
                    {connection.tunnels.map((tunnel, idx) => (
                      <TunnelRow key={idx} tunnel={tunnel} />
                    ))}
                  </div>
                </div>
              )}

              {/* Command */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[10px] uppercase tracking-wider text-stone-500">
                    Command
                  </p>
                  <button
                    onClick={() => handleCopy(connection.command, "command")}
                    className="p-1 rounded hover:bg-white/5 transition-colors"
                    title="Copy command"
                  >
                    {copiedField === "command" ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3 text-stone-500" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-stone-400 font-mono break-all bg-black/20 p-2 rounded-lg">
                  {connection.command}
                </p>
              </div>

              {/* Start time */}
              {connection.startTime && (
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-stone-500 mb-1">
                    Connected Since
                  </p>
                  <p className="text-xs text-stone-400">
                    {new Date(connection.startTime).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Disconnect confirmation modal */}
      <ConfirmModal
        isOpen={isDisconnectModalOpen}
        onClose={() => setIsDisconnectModalOpen(false)}
        onConfirm={handleDisconnect}
        title="Disconnect SSH Session"
        message={
          tunnelCount > 0
            ? `This will disconnect from ${connection.remoteHost} and close ${tunnelCount} active tunnel${tunnelCount > 1 ? "s" : ""}.`
            : `This will disconnect from ${connection.remoteHost}.`
        }
        processName={displayName}
        confirmLabel="Disconnect"
        isLoading={disconnectSSH.isPending}
      />
    </>
  )
}

// Tunnel row component
function TunnelRow({ tunnel }: { tunnel: SSHTunnel }) {
  const isLocal = tunnel.direction === "local"
  const Icon = isLocal ? ArrowRight : ArrowLeft
  const directionLabel = isLocal ? "Local Forward" : "Remote Forward"

  return (
    <div className="flex items-center gap-2 text-xs font-mono bg-black/20 p-2 rounded-lg">
      <span className="text-stone-400">{tunnel.localPort}</span>
      <Icon
        className="h-3 w-3"
        style={{ color: isLocal ? "#22d3ee" : "#f472b6" }}
      />
      <span className="text-stone-400">
        {tunnel.remoteHost}:{tunnel.remotePort}
      </span>
      <span className="text-[10px] text-stone-600 ml-auto">
        {directionLabel}
      </span>
    </div>
  )
}
