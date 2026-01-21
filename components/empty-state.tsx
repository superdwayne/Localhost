"use client"

import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"

export function EmptyState() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className="relative flex flex-col items-center justify-center py-32 text-center">
      {/* Abstract art placeholder - empty canvas waiting */}
      <div className="relative mb-16 w-64 h-80">
        {/* The empty frame */}
        <div className="absolute inset-0 rounded-2xl border border-stone-700/30 bg-stone-900/50" />

        {/* Subtle gradient suggesting art to come */}
        <div
          className={cn(
            "absolute inset-4 rounded-xl opacity-30",
            "bg-gradient-to-br from-amber-500/20 via-transparent to-violet-500/20",
            mounted && "animate-pulse"
          )}
          style={{ animationDuration: '4s' }}
        />

        {/* Placeholder text in frame */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="text-6xl font-mono text-stone-700/50 font-light"
          >
            ····
          </span>
        </div>
      </div>

      {/* Gallery placard */}
      <div className="space-y-6 max-w-lg">
        {/* Label - mono */}
        <p className="text-[10px] uppercase tracking-[0.3em] text-stone-500 font-mono animate-text-reveal">
          Gallery Empty
        </p>

        {/* Title - serif italic (connects to hero) */}
        <h2
          className={cn(
            "text-3xl sm:text-4xl font-light italic text-stone-300",
            "animate-text-reveal"
          )}
          style={{
            fontFamily: 'var(--font-serif), Georgia, serif',
            animationDelay: "0.1s"
          }}
        >
          The canvas awaits
        </h2>

        {/* Description */}
        <p
          className={cn(
            "text-stone-500 leading-relaxed",
            "animate-text-reveal"
          )}
          style={{ animationDelay: "0.2s" }}
        >
          Start a development server and watch it transform into art.
          <br />
          <span className="text-stone-600">Next.js, Vite, Django, Flask, and 50+ more.</span>
        </p>
      </div>

      {/* Command hint */}
      <div
        className={cn(
          "mt-12 px-6 py-3 rounded-xl",
          "bg-stone-900/50 border border-stone-700/30",
          "animate-text-reveal"
        )}
        style={{ animationDelay: "0.3s" }}
      >
        <code className="text-sm font-mono text-stone-400">
          npm run dev
        </code>
      </div>
    </div>
  )
}
