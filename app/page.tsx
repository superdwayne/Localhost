"use client"

import { useState, useEffect, useMemo } from "react"
import Image from "next/image" // Still used for hero landscape
import { cn } from "@/lib/utils"
import { Layout, Server, Database, Wrench, Box, Layers, Terminal } from "lucide-react"
import { usePortsQuery } from "@/lib/hooks/use-ports"
import { useSSHQuery } from "@/lib/hooks/use-ssh"
import { useKillProcess } from "@/lib/hooks/use-kill-process"
import { useToast } from "@/components/toast"
import { useAllProjectSettings, useRecordPortSeen } from "@/lib/stores/ui-store"
import { useUptime } from "@/lib/hooks/use-uptime"
import { type PortInfo, type ServiceCategory } from "@/lib/ports-client"
import { type SSHConnection } from "@/lib/ssh"
import { SSHCard } from "@/components/ssh-card"
import { AgentStatusBadge } from "@/components/agent-status"
import { AgentSetup } from "@/components/agent-setup"

// Category configuration
const CATEGORY_CONFIG: Record<ServiceCategory, { label: string; color: string; Icon: typeof Layout }> = {
  frontend: { label: 'Frontend', color: '#22d3ee', Icon: Layout },
  backend: { label: 'Backend', color: '#a78bfa', Icon: Server },
  database: { label: 'Database', color: '#fbbf24', Icon: Database },
  tool: { label: 'Tool', color: '#34d399', Icon: Wrench },
  ssh: { label: 'SSH', color: '#8b5cf6', Icon: Terminal },
  other: { label: 'Other', color: '#71717a', Icon: Box },
}

// Renaissance & classical art for gallery cards - all from Unsplash for reliability
const ART_IMAGES = [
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

function getArtImage(port: number, index: number): string {
  // Use a more complex seed to avoid collisions between similar ports
  const hash = (port * 1337) ^ (index * 7331)
  const seed = Math.abs(hash) % ART_IMAGES.length
  return ART_IMAGES[seed]
}

// Renaissance masterworks for hero - all from Unsplash for reliability
const HERO_ART = [
  "https://images.unsplash.com/photo-1577720643272-265f09367456?w=1920&q=90", // Sistine Chapel ceiling detail
  "https://images.unsplash.com/photo-1544967082-d9d25d867d66?w=1920&q=90", // Renaissance figure painting
  "https://images.unsplash.com/photo-1578301978018-3005759f48f7?w=1920&q=90", // Classical painting hands/figures
  "https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?w=1920&q=90", // Renaissance art detail
  "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=1920&q=90", // Renaissance portrait
  "https://images.unsplash.com/photo-1549289524-06cf8837ace5?w=1920&q=90", // Museum classical art
]

// The port this application runs on - cannot be killed
const SELF_PORT = 4000

// Art Gallery Card - Beautiful imagery with serif typography connection
function ArtworkCard({ port, index, showCategory = true }: { port: PortInfo; index: number; showCategory?: boolean }) {
  const [isHovered, setIsHovered] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageFallbackIndex, setImageFallbackIndex] = useState(0)
  const killProcess = useKillProcess()
  const { showToast } = useToast()
  const projectSettings = useAllProjectSettings()
  const recordPortSeen = useRecordPortSeen()
  const uptime = useUptime(port.port)

  const category = port.serviceCategory || 'other'
  const categoryConfig = CATEGORY_CONFIG[category]
  const CategoryIcon = categoryConfig.Icon

  useEffect(() => {
    recordPortSeen(port.port)
  }, [port.port, recordPortSeen])

  const settings = projectSettings[port.port]
  const customName = settings?.name
  const displayName = customName || port.detectedName || port.process

  // Get art image with fallback support
  const getImageWithFallback = () => {
    const baseIndex = (port.port * 1337) ^ (index * 7331)
    const imageIndex = (Math.abs(baseIndex) + imageFallbackIndex) % ART_IMAGES.length
    return ART_IMAGES[imageIndex]
  }
  const artImage = getImageWithFallback()

  const handleImageError = () => {
    // Try next image in array, up to 5 attempts
    if (imageFallbackIndex < 5) {
      setImageFallbackIndex(prev => prev + 1)
      setImageLoaded(false)
    }
  }

  const handleKill = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await killProcess.mutateAsync(port.pid)
      showToast("success", `${displayName} has ended`)
    } catch {
      showToast("error", "Could not stop")
    }
  }

  return (
    <article
      className={cn("animate-in group", `delay-${(index % 5) + 1}`)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setShowDetails(false) }}
    >
      {/* The Artwork - Full bleed image with warm color grade */}
      <a
        href={`http://localhost:${port.port}`}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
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

          {/* Warm sepia overlay - renaissance painting feel, matches hero */}
          <div
            className="absolute inset-0 mix-blend-multiply opacity-25"
            style={{ background: 'linear-gradient(to bottom, #2a2418 0%, #1a1510 100%)' }}
          />

          {/* Gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />

          {/* Port number - large, elegant display */}
          <div className="absolute top-6 right-6 flex flex-col items-end">
            <span
              className="font-mono text-6xl sm:text-7xl font-extralight tracking-tighter"
              style={{
                color: '#f0e6d3',
                textShadow: '0 4px 30px rgba(0,0,0,0.7)',
              }}
            >
              {port.port}
            </span>
            {/* Live indicator */}
            <div className="flex items-center gap-2 mt-2">
              <div className="relative">
                <span
                  className="absolute inset-0 rounded-full animate-ping opacity-50"
                  style={{ backgroundColor: '#c9a962', animationDuration: '2s' }}
                />
                <span
                  className="relative block w-2 h-2 rounded-full"
                  style={{ backgroundColor: '#c9a962' }}
                />
              </div>
              <span className="text-[10px] uppercase tracking-widest" style={{ color: '#c9a962' }}>Live</span>
            </div>
          </div>

          {/* Category badge - warm gold accent */}
          {showCategory && (
            <div
              className="absolute top-6 left-6 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] uppercase tracking-wider font-medium backdrop-blur-md"
              style={{
                backgroundColor: 'rgba(201, 169, 98, 0.15)',
                color: '#c9a962',
                border: '1px solid rgba(201, 169, 98, 0.3)',
              }}
            >
              <CategoryIcon className="h-3 w-3" />
              <span>{categoryConfig.label}</span>
            </div>
          )}

          {/* End button - always visible */}
          <button
            onClick={handleKill}
            disabled={killProcess.isPending}
            className={cn(
              "absolute bottom-24 right-6 z-10",
              "px-5 py-2.5 rounded-full",
              "text-[11px] font-medium tracking-widest uppercase",
              "backdrop-blur-md",
              "border transition-all duration-300",
              killProcess.isPending
                ? "bg-black/40 text-white/50 border-white/10 cursor-not-allowed"
                : "bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30 hover:border-rose-500/50"
            )}
          >
            {killProcess.isPending ? "Ending..." : "End Server"}
          </button>

          {/* Bottom info - Process name in SERIF ITALIC (connects to "Gallery" in hero) */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <h3
              className="text-2xl font-light italic mb-1"
              style={{
                fontFamily: 'var(--font-serif), Georgia, serif',
                color: '#f5ebe0',
                textShadow: '0 2px 20px rgba(0,0,0,0.5)',
              }}
            >
              {displayName}
            </h3>
            <p className="text-sm" style={{ color: '#c9a962' }}>
              {port.detectedType || "Process"}
            </p>
          </div>

          {/* Hover overlay */}
          <div
            className={cn(
              "absolute inset-0 backdrop-blur-sm flex flex-col items-center justify-center gap-4",
              "transition-opacity duration-500 pointer-events-none",
              isHovered ? "opacity-100" : "opacity-0"
            )}
            style={{ backgroundColor: 'rgba(15, 13, 10, 0.85)' }}
          >
            <span
              className="text-lg tracking-[0.2em] uppercase italic"
              style={{
                fontFamily: 'var(--font-serif), Georgia, serif',
                color: '#f5ebe0',
              }}
            >
              View Project
            </span>
            <div className="w-12 h-px" style={{ backgroundColor: '#c9a962' }} />
            <span className="text-xs font-mono" style={{ color: '#c9a962' }}>localhost:{port.port}</span>
          </div>
        </div>
      </a>

      {/* Museum placard beneath - serif for title, mono for data */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-stone-400">
          {uptime && <span className="font-mono">{uptime.formatted}</span>}
          <span className="text-stone-600">·</span>
          <span className="font-mono">PID {port.pid}</span>
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-[10px] text-stone-500 hover:text-stone-300 transition-colors uppercase tracking-widest"
        >
          {showDetails ? "Less" : "More"}
        </button>
      </div>

      {/* Expandable details */}
      {showDetails && (
        <div className="mt-3 space-y-2 text-xs text-stone-500 animate-in">
          {port.workingDirectory && (
            <p className="font-mono truncate" title={port.workingDirectory}>
              {port.workingDirectory}
            </p>
          )}
          {(port.memoryUsage || port.cpuUsage) && (
            <p className="font-mono">
              {port.memoryUsage && `${port.memoryUsage} mem`}
              {port.memoryUsage && port.cpuUsage && " · "}
              {port.cpuUsage && `${port.cpuUsage} cpu`}
            </p>
          )}
          {port.fullCommand && (
            <p className="font-mono text-[10px] text-stone-600 truncate" title={port.fullCommand}>
              {port.fullCommand}
            </p>
          )}
        </div>
      )}
    </article>
  )
}

// Category filter options
const CATEGORY_FILTERS: { id: ServiceCategory | 'all'; label: string; Icon: typeof Layout }[] = [
  { id: 'all', label: 'All', Icon: Layers },
  { id: 'frontend', label: 'Frontend', Icon: Layout },
  { id: 'backend', label: 'Backend', Icon: Server },
  { id: 'database', label: 'Database', Icon: Database },
  { id: 'tool', label: 'Tools', Icon: Wrench },
  { id: 'ssh', label: 'SSH', Icon: Terminal },
]

// Union type for gallery items
type GalleryItem =
  | { type: 'port'; data: PortInfo }
  | { type: 'ssh'; data: SSHConnection }

export default function Home() {
  const { data: ports, isLoading: portsLoading, error: portsError, refetch, agentStatus, isAgentMode } = usePortsQuery()
  const { data: sshConnections, isLoading: sshLoading, error: sshError } = useSSHQuery()

  // Combine loading/error states
  const isLoading = portsLoading || sshLoading
  const error = portsError || sshError

  // Check if empty (excluding this app itself)
  const portsWithoutSelf = ports?.filter(p => p.port !== SELF_PORT)
  const hasContent = (portsWithoutSelf && portsWithoutSelf.length > 0) || (sshConnections && sshConnections.length > 0)
  const isEmpty = !hasContent
  const [mounted, setMounted] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<ServiceCategory | 'all'>('all')

  // In agent mode, show setup when disconnected
  const showAgentSetup = isAgentMode && agentStatus === 'disconnected'

  useEffect(() => {
    setMounted(true)
  }, [])

  // Combine ports and SSH into gallery items
  const allGalleryItems: GalleryItem[] = useMemo(() => {
    const items: GalleryItem[] = []

    // Add ports (excluding self)
    if (portsWithoutSelf) {
      for (const port of portsWithoutSelf) {
        items.push({ type: 'port', data: port })
      }
    }

    // Add SSH connections
    if (sshConnections) {
      for (const ssh of sshConnections) {
        items.push({ type: 'ssh', data: ssh })
      }
    }

    return items
  }, [portsWithoutSelf, sshConnections])

  // Filter gallery items by category
  const filteredItems = useMemo(() => {
    if (categoryFilter === 'all') return allGalleryItems
    if (categoryFilter === 'ssh') {
      return allGalleryItems.filter(item => item.type === 'ssh')
    }
    return allGalleryItems.filter(item =>
      item.type === 'port' && item.data.serviceCategory === categoryFilter
    )
  }, [allGalleryItems, categoryFilter])

  // Count items by category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allGalleryItems.length }

    // Count ports by category
    for (const item of allGalleryItems) {
      if (item.type === 'port') {
        const cat = item.data.serviceCategory || 'other'
        counts[cat] = (counts[cat] || 0) + 1
      } else if (item.type === 'ssh') {
        counts['ssh'] = (counts['ssh'] || 0) + 1
      }
    }

    return counts
  }, [allGalleryItems])

  // Pick random renaissance art on each page load (client-side only to avoid hydration mismatch)
  const [heroImage, setHeroImage] = useState(HERO_ART[0])

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * HERO_ART.length)
    setHeroImage(HERO_ART[randomIndex])
  }, [])

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-deep)' }}>
      {/* Hero - Renaissance art piece, classical museum quality */}
      <section className="h-screen relative overflow-hidden">
        {/* Full-bleed classical art background */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, #1a1510 0%, #0f0d0a 100%)'
          }}
        >
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover animate-ken-burns"
          />

          {/* Warm sepia overlay - classical painting feel */}
          <div
            className="absolute inset-0 mix-blend-multiply opacity-30"
            style={{ background: 'linear-gradient(to bottom, #2a2418 0%, #1a1510 100%)' }}
          />

          {/* Darken overlay for text readability */}
          <div className="absolute inset-0 bg-black/30" />

          {/* Dramatic vignette - like gallery lighting */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(0,0,0,0.7)_100%)]" />
        </div>

        {/* Tagline - centered upper area with gold highlight */}
        <div className="absolute top-1/3 left-0 right-0 text-center">
          <p
            className={cn(
              "inline-block px-4 py-2 text-lg md:text-xl tracking-[0.2em] uppercase font-light",
              "animate-in delay-1"
            )}
            style={{
              fontFamily: 'var(--font-serif), Georgia, serif',
              fontStyle: 'italic',
              backgroundColor: '#c9a962',
              color: '#1a1510',
            }}
          >
            {isLoading
              ? "Discovering your servers..."
              : isEmpty
                ? "The canvas awaits"
                : "Where code becomes art"
            }
          </p>
        </div>

        {/* Large split title - "Localhost ─── Gallery" */}
        <div className="absolute bottom-24 md:bottom-28 left-0 right-0 px-6 md:px-12">
          <div className="flex items-center justify-center gap-4 md:gap-8 animate-in delay-2">
            {/* Left word - Technical/Mono style */}
            <span
              className="text-[12vw] md:text-[10vw] leading-none select-none"
              style={{
                fontFamily: 'var(--font-mono), ui-monospace, monospace',
                color: '#f0e6d3',
                letterSpacing: '-0.02em',
                textShadow: '0 4px 60px rgba(0,0,0,0.8)',
              }}
            >
              Localhost
            </span>

            {/* Connecting line - gold accent */}
            <span
              className="hidden md:block w-16 lg:w-24 h-[1px] animate-in delay-3"
              style={{ background: 'linear-gradient(90deg, transparent, #c9a962, transparent)' }}
            />

            {/* Right word - Elegant serif style */}
            <span
              className="text-[12vw] md:text-[10vw] leading-none italic select-none"
              style={{
                fontFamily: 'var(--font-serif), "Cormorant", Georgia, serif',
                color: '#f5ebe0',
                fontWeight: 300,
                letterSpacing: '-0.02em',
                textShadow: '0 4px 60px rgba(0,0,0,0.8)',
              }}
            >
              Gallery
            </span>
          </div>

          {/* Port count indicator - gallery scroll hint */}
          {!isEmpty && !isLoading && (
            <div className="flex flex-col items-center mt-8 animate-in delay-4">
              <button
                onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
                className="group flex flex-col items-center gap-4 text-[#c9a962]/60 hover:text-[#c9a962] transition-colors"
              >
                <span className="text-xs tracking-[0.2em] uppercase">
                  {ports?.length} {ports?.length === 1 ? 'Work' : 'Works'} on Display
                </span>
                {/* Vertical line scroll indicator - gallery style */}
                <div className="relative h-12 w-px bg-[#c9a962]/20 overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-b from-[#c9a962]/60 to-transparent animate-scroll-hint" />
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Minimal header - floating on top */}
        <header className="absolute top-0 left-0 right-0 z-50 p-8 md:p-12 flex items-center justify-between">
          <span
            className="text-stone-200/60 text-sm tracking-[0.2em] uppercase animate-in"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
          >
            Localhost
          </span>
          <div className="flex items-center gap-4 animate-in delay-1">
            {isAgentMode && agentStatus && (
              <AgentStatusBadge status={agentStatus} />
            )}
            <span className="text-stone-200/40 text-sm">
              {new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" })}
            </span>
          </div>
        </header>

      </section>

      {/* Content - Gallery space with warm undertone */}
      <main className="px-8 md:px-16" style={{ background: 'var(--bg-warm)' }}>
        {/* Agent Setup (when in agent mode but disconnected) */}
        {showAgentSetup && (
          <AgentSetup />
        )}

        {/* Error (only show in non-agent mode or when connected) */}
        {error && !showAgentSetup && (
          <section className="min-h-[60vh] flex items-center justify-center">
            <div className="text-center">
              <p className="text-xs text-stone-200/30 tracking-[0.3em] uppercase mb-4">Connection Lost</p>
              <p className="text-2xl font-light text-stone-200/80 mb-8">The gallery is temporarily closed</p>
              <button
                onClick={() => refetch()}
                className="text-sm text-stone-200/40 hover:text-stone-200/80 transition-colors underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          </section>
        )}

        {/* Loading */}
        {isLoading && !showAgentSetup && (
          <section className="min-h-[60vh] flex items-center justify-center">
            <div className="text-center">
              <div className="w-px h-16 bg-white/20 mx-auto mb-8 animate-pulse" />
              <p className="text-xs text-stone-200/30 tracking-[0.3em] uppercase">
                {isAgentMode ? 'Connecting to agent...' : 'Curating'}
              </p>
            </div>
          </section>
        )}

        {/* Empty State */}
        {!isLoading && !error && isEmpty && !showAgentSetup && (
          <section className="min-h-[80vh] flex items-center">
            <div className="max-w-2xl">
              <div className="mb-12">
                <div className="w-32 h-32 border border-white/10 flex items-center justify-center">
                  <div className="w-2 h-2 bg-white/20 rounded-full animate-pulse" />
                </div>
              </div>
              <h2 className="text-4xl md:text-5xl font-light text-stone-100leading-tight mb-6">
                The gallery awaits
                <br />
                <span className="text-stone-200/40 italic">your creation</span>
              </h2>
              <p className="text-lg text-stone-200/40 leading-relaxed mb-8">
                Start a development server and watch as it transforms into art.
                We recognize Next.js, Vite, Django, Flask, Express, and 50+ more.
              </p>
              <code className="inline-block text-sm font-mono text-stone-200/60 bg-white/5 px-4 py-2 border border-white/10">
                npm run dev
              </code>
            </div>
          </section>
        )}

        {/* The Gallery */}
        {!isLoading && !error && !isEmpty && !showAgentSetup && (
          <>
            {/* Gallery intro */}
            <section className="py-24 border-t border-white/10">
              <div className="flex flex-col gap-8">
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="text-xs text-stone-200/30 tracking-[0.3em] uppercase mb-2 animate-in">
                      The Collection
                    </p>
                    <p className="text-2xl font-light text-stone-100animate-in delay-1">
                      {filteredItems.length} {filteredItems.length === 1 ? "work" : "works"} on display
                    </p>
                  </div>
                  <p className="text-xs text-stone-200/30 animate-in delay-2">
                    {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </p>
                </div>

                {/* Category filters */}
                <div className="flex flex-wrap gap-2 animate-in delay-3">
                  {CATEGORY_FILTERS.map(({ id, label, Icon }) => {
                    const count = categoryCounts[id] || 0
                    if (count === 0 && id !== 'all') return null

                    const isActive = categoryFilter === id
                    const color = id === 'all' ? '#ffffff' : CATEGORY_CONFIG[id as ServiceCategory].color

                    return (
                      <button
                        key={id}
                        onClick={() => setCategoryFilter(id)}
                        className={cn(
                          "flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium",
                          "transition-all duration-300",
                          "border backdrop-blur-sm",
                          isActive
                            ? "bg-white/10 border-white/30"
                            : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                        )}
                        style={{
                          color: isActive ? color : 'rgba(255,255,255,0.6)',
                        }}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span className="tracking-wider uppercase">{label}</span>
                        <span className={cn(
                          "px-1.5 py-0.5 rounded-full text-[9px]",
                          isActive ? "bg-white/20" : "bg-white/5"
                        )}>
                          {count}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </section>

            {/* The Gallery Grid */}
            <section className="pb-32">
              <div
                className={cn(
                  "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12",
                  mounted ? "opacity-100" : "opacity-0"
                )}
                style={{ transition: "opacity 0.8s ease-out" }}
              >
                {filteredItems.map((item, index) =>
                  item.type === 'port' ? (
                    <ArtworkCard key={`port-${item.data.port}`} port={item.data} index={index} />
                  ) : (
                    <SSHCard key={`ssh-${item.data.pid}`} connection={item.data} index={index} />
                  )
                )}
              </div>
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="px-8 md:px-16 py-16 border-t border-stone-200/10" style={{ background: 'var(--bg-deep)' }}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <p className="text-xs text-stone-200/30">
            Manage your local dev servers with elegance
          </p>
          <div className="flex items-center gap-8 text-xs text-stone-200/30">
            <span>50+ frameworks</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
