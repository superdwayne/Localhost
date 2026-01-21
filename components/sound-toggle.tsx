"use client"

import { Volume2, VolumeX } from "lucide-react"
import { cn } from "@/lib/utils"
import { useSoundEnabled, useToggleSound } from "@/lib/stores/ui-store"

export function SoundToggle() {
  const soundEnabled = useSoundEnabled()
  const toggleSound = useToggleSound()

  return (
    <button
      onClick={toggleSound}
      className={cn(
        "flex items-center gap-2.5 rounded-2xl px-4 py-2.5",
        "glass-card",
        "text-sm font-medium",
        "transition-all duration-300",
        "hover:bg-white/[0.06] active:scale-[0.97]",
        soundEnabled ? "text-glow-amber" : "text-light-dim"
      )}
      title={soundEnabled ? "Sound effects enabled" : "Sound effects disabled"}
    >
      {soundEnabled ? (
        <Volume2 className="h-4 w-4" />
      ) : (
        <VolumeX className="h-4 w-4" />
      )}
      <span className="hidden sm:inline text-[10px] uppercase tracking-[0.15em]">
        {soundEnabled ? "Sound On" : "Sound Off"}
      </span>
    </button>
  )
}
