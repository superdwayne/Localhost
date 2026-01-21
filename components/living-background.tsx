"use client"

import { useEffect, useRef } from "react"

interface Orb {
  x: number
  y: number
  radius: number
  color: string
  vx: number
  vy: number
  phase: number
}

export function LivingBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const orbsRef = useRef<Orb[]>([])
  const mouseRef = useRef({ x: 0, y: 0 })
  const frameRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener("resize", resize)

    // Track mouse
    const handleMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener("mousemove", handleMouse)

    // Initialize orbs
    const colors = [
      "rgba(34, 211, 238, 0.15)",  // cyan
      "rgba(167, 139, 250, 0.12)", // violet
      "rgba(251, 113, 133, 0.1)",  // rose
      "rgba(52, 211, 153, 0.1)",   // emerald
      "rgba(96, 165, 250, 0.12)",  // blue
    ]

    orbsRef.current = Array.from({ length: 5 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: 200 + Math.random() * 300,
      color: colors[i % colors.length],
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * Math.PI * 2,
    }))

    // Animation loop
    let animationId: number
    const animate = (time: number) => {
      frameRef.current = time

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update and draw orbs
      orbsRef.current.forEach((orb) => {
        // Gentle attraction to mouse
        const dx = mouseRef.current.x - orb.x
        const dy = mouseRef.current.y - orb.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist > 0 && dist < 500) {
          orb.vx += (dx / dist) * 0.01
          orb.vy += (dy / dist) * 0.01
        }

        // Apply velocity with damping
        orb.x += orb.vx
        orb.y += orb.vy
        orb.vx *= 0.99
        orb.vy *= 0.99

        // Breathing effect
        const breathe = Math.sin(time * 0.0005 + orb.phase) * 0.1 + 1
        const currentRadius = orb.radius * breathe

        // Bounce off edges softly
        if (orb.x < -currentRadius) orb.x = canvas.width + currentRadius
        if (orb.x > canvas.width + currentRadius) orb.x = -currentRadius
        if (orb.y < -currentRadius) orb.y = canvas.height + currentRadius
        if (orb.y > canvas.height + currentRadius) orb.y = -currentRadius

        // Draw orb with radial gradient
        const gradient = ctx.createRadialGradient(
          orb.x, orb.y, 0,
          orb.x, orb.y, currentRadius
        )
        gradient.addColorStop(0, orb.color)
        gradient.addColorStop(1, "transparent")

        ctx.beginPath()
        ctx.arc(orb.x, orb.y, currentRadius, 0, Math.PI * 2)
        ctx.fillStyle = gradient
        ctx.fill()
      })

      animationId = requestAnimationFrame(animate)
    }

    animate(0)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener("resize", resize)
      window.removeEventListener("mousemove", handleMouse)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-20 pointer-events-none"
      style={{ filter: "blur(80px)" }}
    />
  )
}
