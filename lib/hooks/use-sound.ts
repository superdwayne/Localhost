"use client"

import { useCallback, useRef } from "react"
import { useUIStore } from "@/lib/stores/ui-store"

type SoundType = "success" | "error" | "click" | "favorite"

// Audio context singleton (lazy initialized)
let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  }
  return audioContext
}

// Sound configurations - subtle, professional tones
const SOUNDS: Record<SoundType, { frequency: number; duration: number; type: OscillatorType; gain: number }> = {
  success: { frequency: 880, duration: 0.1, type: "sine", gain: 0.08 },
  error: { frequency: 220, duration: 0.15, type: "triangle", gain: 0.06 },
  click: { frequency: 1200, duration: 0.05, type: "sine", gain: 0.04 },
  favorite: { frequency: 1320, duration: 0.08, type: "sine", gain: 0.06 },
}

export function useSound() {
  const soundEnabled = useUIStore((s) => s.soundEnabled)
  const isPlayingRef = useRef(false)

  const playSound = useCallback((type: SoundType) => {
    if (!soundEnabled || isPlayingRef.current) return

    const ctx = getAudioContext()
    if (!ctx) return

    // Resume context if suspended (browser autoplay policy)
    if (ctx.state === "suspended") {
      ctx.resume()
    }

    const config = SOUNDS[type]
    if (!config) return

    isPlayingRef.current = true

    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.type = config.type
    oscillator.frequency.setValueAtTime(config.frequency, ctx.currentTime)

    // Quick fade in/out to avoid clicks
    gainNode.gain.setValueAtTime(0, ctx.currentTime)
    gainNode.gain.linearRampToValueAtTime(config.gain, ctx.currentTime + 0.01)
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + config.duration)

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + config.duration)

    oscillator.onended = () => {
      isPlayingRef.current = false
    }
  }, [soundEnabled])

  return { playSound, soundEnabled }
}
