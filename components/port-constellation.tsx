"use client"

import { useEffect, useRef } from "react"

interface PortNode {
  port: number
  x: number
  y: number
  targetX: number
  targetY: number
  radius: number
  color: string
  connections: number[]
  pulsePhase: number
}

interface PortConstellationProps {
  ports: number[]
  className?: string
}

const COLORS = [
  "#22d3ee", // cyan
  "#a78bfa", // violet
  "#fb7185", // rose
  "#fbbf24", // amber
  "#34d399", // emerald
  "#60a5fa", // blue
]

export function PortConstellation({ ports, className }: PortConstellationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const nodesRef = useRef<PortNode[]>([])
  const animationRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.offsetWidth
    const height = canvas.offsetHeight
    canvas.width = width * 2 // Retina
    canvas.height = height * 2
    ctx.scale(2, 2)

    // Create nodes in a circular constellation pattern
    const centerX = width / 2
    const centerY = height / 2
    const radius = Math.min(width, height) * 0.35

    nodesRef.current = ports.slice(0, 8).map((port, i) => {
      const angle = (i / Math.min(ports.length, 8)) * Math.PI * 2 - Math.PI / 2
      const x = centerX + Math.cos(angle) * radius
      const y = centerY + Math.sin(angle) * radius

      return {
        port,
        x: centerX,
        y: centerY,
        targetX: x,
        targetY: y,
        radius: 6,
        color: COLORS[port % COLORS.length],
        connections: ports.filter((_, j) => Math.abs(i - j) === 1 || (i === 0 && j === ports.length - 1)),
        pulsePhase: Math.random() * Math.PI * 2,
      }
    })

    let time = 0
    const animate = () => {
      time += 0.016
      ctx.clearRect(0, 0, width, height)

      const nodes = nodesRef.current

      // Ease nodes to target positions
      nodes.forEach((node) => {
        node.x += (node.targetX - node.x) * 0.05
        node.y += (node.targetY - node.y) * 0.05
      })

      // Draw connections
      ctx.lineWidth = 1
      nodes.forEach((node, i) => {
        nodes.forEach((other, j) => {
          if (j <= i) return

          const dx = other.x - node.x
          const dy = other.y - node.y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < radius * 1.5) {
            const alpha = Math.max(0, 1 - dist / (radius * 1.5)) * 0.15
            ctx.beginPath()
            ctx.moveTo(node.x, node.y)
            ctx.lineTo(other.x, other.y)
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`
            ctx.stroke()
          }
        })
      })

      // Draw nodes
      nodes.forEach((node) => {
        const pulse = Math.sin(time * 2 + node.pulsePhase) * 0.3 + 1

        // Glow
        const gradient = ctx.createRadialGradient(
          node.x, node.y, 0,
          node.x, node.y, node.radius * 4 * pulse
        )
        gradient.addColorStop(0, node.color + "40")
        gradient.addColorStop(1, "transparent")
        ctx.beginPath()
        ctx.arc(node.x, node.y, node.radius * 4 * pulse, 0, Math.PI * 2)
        ctx.fillStyle = gradient
        ctx.fill()

        // Core
        ctx.beginPath()
        ctx.arc(node.x, node.y, node.radius * pulse, 0, Math.PI * 2)
        ctx.fillStyle = node.color
        ctx.fill()

        // Inner glow
        ctx.beginPath()
        ctx.arc(node.x, node.y, node.radius * 0.5 * pulse, 0, Math.PI * 2)
        ctx.fillStyle = "#fff"
        ctx.fill()
      })

      // Draw center
      const centerPulse = Math.sin(time * 1.5) * 0.2 + 1
      const centerGradient = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, 30 * centerPulse
      )
      centerGradient.addColorStop(0, "rgba(167, 139, 250, 0.3)")
      centerGradient.addColorStop(0.5, "rgba(167, 139, 250, 0.1)")
      centerGradient.addColorStop(1, "transparent")
      ctx.beginPath()
      ctx.arc(centerX, centerY, 30 * centerPulse, 0, Math.PI * 2)
      ctx.fillStyle = centerGradient
      ctx.fill()

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationRef.current)
    }
  }, [ports])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: "100%", height: "100%" }}
    />
  )
}
