"use client"

import { useEffect, useRef } from "react"

interface GenerativeArtProps {
  seed?: number
  className?: string
}

export function GenerativeArt({ seed = 42, className }: GenerativeArtProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // High DPI support
    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)

    const width = rect.width
    const height = rect.height

    // Seeded random for reproducible art
    let seedValue = seed
    const random = () => {
      seedValue = (seedValue * 9301 + 49297) % 233280
      return seedValue / 233280
    }

    // Color palette - rich, painterly
    const palette = [
      { r: 15, g: 23, b: 42 },    // deep blue
      { r: 30, g: 41, b: 59 },    // slate
      { r: 51, g: 65, b: 85 },    // medium slate
      { r: 100, g: 116, b: 139 }, // light slate
      { r: 148, g: 163, b: 184 }, // silver
      { r: 203, g: 213, b: 225 }, // pale
    ]

    // Accent colors - like paint strokes
    const accents = [
      { r: 244, g: 63, b: 94 },   // rose
      { r: 251, g: 146, b: 60 },  // orange
      { r: 250, g: 204, b: 21 },  // yellow
      { r: 34, g: 197, b: 94 },   // green
      { r: 14, g: 165, b: 233 },  // sky
      { r: 168, g: 85, b: 247 },  // purple
    ]

    // Clear with deep background
    ctx.fillStyle = "#030712"
    ctx.fillRect(0, 0, width, height)

    // Layer 1: Large flowing gradients (like watercolor washes)
    for (let i = 0; i < 5; i++) {
      const x = random() * width
      const y = random() * height
      const radius = 200 + random() * 400
      const color = palette[Math.floor(random() * palette.length)]

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
      gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0.4)`)
      gradient.addColorStop(0.5, `rgba(${color.r}, ${color.g}, ${color.b}, 0.1)`)
      gradient.addColorStop(1, "transparent")

      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)
    }

    // Layer 2: Flowing curves (like brush strokes)
    ctx.lineCap = "round"
    ctx.lineJoin = "round"

    for (let i = 0; i < 20; i++) {
      ctx.beginPath()

      let x = random() * width
      let y = random() * height
      ctx.moveTo(x, y)

      const points = 5 + Math.floor(random() * 10)
      for (let j = 0; j < points; j++) {
        const cp1x = x + (random() - 0.5) * 300
        const cp1y = y + (random() - 0.5) * 300
        x = x + (random() - 0.5) * 400
        y = y + (random() - 0.5) * 400
        ctx.quadraticCurveTo(cp1x, cp1y, x, y)
      }

      const color = palette[Math.floor(random() * palette.length)]
      ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${0.1 + random() * 0.2})`
      ctx.lineWidth = 1 + random() * 3
      ctx.stroke()
    }

    // Layer 3: Accent strokes (bold, painterly)
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()

      let x = random() * width
      let y = random() * height
      ctx.moveTo(x, y)

      const points = 3 + Math.floor(random() * 5)
      for (let j = 0; j < points; j++) {
        const cp1x = x + (random() - 0.5) * 200
        const cp1y = y + (random() - 0.5) * 200
        x = x + (random() - 0.5) * 300
        y = y + (random() - 0.5) * 300
        ctx.quadraticCurveTo(cp1x, cp1y, x, y)
      }

      const accent = accents[Math.floor(random() * accents.length)]
      ctx.strokeStyle = `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${0.05 + random() * 0.15})`
      ctx.lineWidth = 2 + random() * 8
      ctx.stroke()
    }

    // Layer 4: Scattered dots/circles (like paint splatter)
    for (let i = 0; i < 100; i++) {
      const x = random() * width
      const y = random() * height
      const radius = 1 + random() * 4

      const useAccent = random() > 0.7
      const color = useAccent
        ? accents[Math.floor(random() * accents.length)]
        : palette[Math.floor(random() * palette.length)]

      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${0.1 + random() * 0.4})`
      ctx.fill()
    }

    // Layer 5: Fine lines (like pencil marks)
    ctx.lineWidth = 0.5
    for (let i = 0; i < 50; i++) {
      const x1 = random() * width
      const y1 = random() * height
      const length = 50 + random() * 150
      const angle = random() * Math.PI * 2
      const x2 = x1 + Math.cos(angle) * length
      const y2 = y1 + Math.sin(angle) * length

      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.02 + random() * 0.05})`
      ctx.stroke()
    }

    // Layer 6: Soft glowing orbs
    for (let i = 0; i < 3; i++) {
      const x = random() * width
      const y = random() * height
      const radius = 100 + random() * 200
      const accent = accents[Math.floor(random() * accents.length)]

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
      gradient.addColorStop(0, `rgba(${accent.r}, ${accent.g}, ${accent.b}, 0.15)`)
      gradient.addColorStop(0.3, `rgba(${accent.r}, ${accent.g}, ${accent.b}, 0.05)`)
      gradient.addColorStop(1, "transparent")

      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)
    }

  }, [seed])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: "100%", height: "100%" }}
    />
  )
}
