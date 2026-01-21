"use client"

import { useState, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { usePortsQuery } from "@/lib/hooks/use-ports"
import { ArtPiece } from "@/components/art-piece"
import { GenerativeArt } from "@/components/generative-art"
import { useAllProjectSettings } from "@/lib/stores/ui-store"

export function ArtGallery() {
  const { data: ports, isLoading, error, refetch } = usePortsQuery()
  const projectSettings = useAllProjectSettings()
  const [scrollY, setScrollY] = useState(0)
  const [mounted, setMounted] = useState(false)
  const galleryRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Generate unique seed for art based on ports
  const artSeed = ports?.reduce((acc, p) => acc + p.port, 0) || 42

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="inline-block w-1 h-16 bg-white/20 animate-pulse" />
          <p className="mt-8 text-white/30 text-xs tracking-[0.5em] uppercase">
            Composing
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center max-w-md">
          <p className="text-red-400/60 text-xs tracking-[0.5em] uppercase mb-4">
            Connection Lost
          </p>
          <h2 className="text-4xl font-extralight text-white/80 mb-8">
            Unable to find your servers
          </h2>
          <button
            onClick={() => refetch()}
            className="text-white/40 text-sm tracking-wider hover:text-white/60 transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  const isEmpty = !ports || ports.length === 0

  return (
    <div ref={galleryRef} className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Section 1: Hero - Full screen artistic title */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Generative art background */}
        <div className="absolute inset-0">
          <GenerativeArt seed={artSeed} className="w-full h-full" />
        </div>

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black" />

        {/* Title */}
        <div
          className="relative z-10 text-center"
          style={{
            transform: `translateY(${scrollY * 0.3}px)`,
            opacity: Math.max(0, 1 - scrollY / 500),
          }}
        >
          <h1
            className={cn(
              "font-extralight tracking-tight leading-none",
              "animate-text-reveal"
            )}
            style={{
              fontSize: "clamp(4rem, 15vw, 12rem)",
            }}
          >
            localhost
          </h1>

          <div
            className="mt-8 flex items-center justify-center gap-4 animate-text-reveal"
            style={{ animationDelay: "0.2s" }}
          >
            <div className="w-12 h-px bg-white/20" />
            <p className="text-white/40 text-xs tracking-[0.5em] uppercase">
              {isEmpty ? "Awaiting Creation" : `${ports.length} Living Process${ports.length !== 1 ? "es" : ""}`}
            </p>
            <div className="w-12 h-px bg-white/20" />
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          className={cn(
            "absolute bottom-12 left-1/2 -translate-x-1/2",
            "flex flex-col items-center gap-4",
            "animate-text-reveal"
          )}
          style={{ animationDelay: "0.5s" }}
        >
          <span className="text-white/20 text-[10px] tracking-[0.3em] uppercase">
            Scroll to explore
          </span>
          <div className="w-px h-12 bg-gradient-to-b from-white/20 to-transparent" />
        </div>
      </section>

      {/* Section 2: The Gallery */}
      {isEmpty ? (
        // Empty state as art
        <section className="min-h-screen flex items-center justify-center px-8">
          <div className="text-center max-w-2xl">
            <div className="mb-16 flex justify-center">
              <div className="relative">
                <div className="w-32 h-32 rounded-full border border-white/10" />
                <div className="absolute inset-4 rounded-full border border-white/5" />
                <div className="absolute inset-8 rounded-full border border-white/5" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white/20 animate-pulse" />
                </div>
              </div>
            </div>

            <h2 className="text-5xl md:text-6xl font-extralight mb-8 leading-tight">
              The canvas awaits
              <br />
              <span className="text-white/40">your creation</span>
            </h2>

            <p className="text-white/30 text-lg leading-relaxed mb-12">
              Start a development server and watch as it transforms into art.
              Each process becomes a living piece in your collection.
            </p>

            <div className="inline-block px-6 py-3 border border-white/10 rounded-full">
              <code className="text-white/40 text-sm font-mono">npm run dev</code>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Gallery intro */}
          <section className="py-32 px-8">
            <div className="max-w-4xl mx-auto text-center">
              <p className="text-white/30 text-xs tracking-[0.5em] uppercase mb-8">
                The Collection
              </p>
              <h2 className="text-4xl md:text-5xl font-extralight leading-tight">
                {ports.length} process{ports.length !== 1 ? "es" : ""} running,
                <br />
                <span className="text-white/40">each a unique piece</span>
              </h2>
            </div>
          </section>

          {/* The pieces */}
          <section className="relative py-24 px-8">
            {/* Scattered art pieces */}
            <div className="max-w-7xl mx-auto">
              <div
                className={cn(
                  "flex flex-wrap justify-center items-center gap-12 md:gap-16",
                  mounted ? "opacity-100" : "opacity-0"
                )}
                style={{
                  transition: "opacity 1s ease-out",
                }}
              >
                {ports.map((port, index) => {
                  const settings = projectSettings[port.port]
                  return (
                    <div
                      key={port.port}
                      className="animate-rise"
                      style={{
                        animationDelay: `${index * 0.15}s`,
                      }}
                    >
                      <ArtPiece
                        port={port.port}
                        process={port.process}
                        pid={port.pid}
                        index={index}
                        total={ports.length}
                        customName={settings?.name}
                        customColor={settings?.color}
                      />
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Artistic divider */}
          <section className="py-32 flex justify-center">
            <div className="flex items-center gap-4">
              <div className="w-2 h-2 rounded-full bg-white/10" />
              <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              <div className="w-2 h-2 rounded-full bg-white/10" />
            </div>
          </section>
        </>
      )}

      {/* Section 3: Footer as art */}
      <footer className="py-32 px-8 border-t border-white/5">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-white/20 text-xs tracking-[0.3em] uppercase">
            Manage your local dev servers with elegance
          </p>

          <div className="mt-12 flex justify-center gap-1">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full bg-white/10"
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
