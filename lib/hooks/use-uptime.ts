"use client"

import { useState, useEffect } from "react"
import { usePortStartTimes } from "@/lib/stores/ui-store"

interface UptimeDisplay {
  formatted: string
  seconds: number
  minutes: number
  hours: number
  days: number
}

function formatUptime(ms: number): UptimeDisplay {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  let formatted: string

  if (days > 0) {
    formatted = `${days}d ${hours % 24}h`
  } else if (hours > 0) {
    formatted = `${hours}h ${minutes % 60}m`
  } else if (minutes > 0) {
    formatted = `${minutes}m ${seconds % 60}s`
  } else {
    formatted = `${seconds}s`
  }

  return {
    formatted,
    seconds: seconds % 60,
    minutes: minutes % 60,
    hours: hours % 24,
    days,
  }
}

export function useUptime(port: number): UptimeDisplay | null {
  const portStartTimes = usePortStartTimes()
  const startTime = portStartTimes[port]
  const [uptime, setUptime] = useState<UptimeDisplay | null>(null)

  useEffect(() => {
    if (!startTime) {
      setUptime(null)
      return
    }

    // Initial calculation
    const elapsed = Date.now() - startTime
    setUptime(formatUptime(elapsed))

    // Update every second
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      setUptime(formatUptime(elapsed))
    }, 1000)

    return () => clearInterval(interval)
  }, [startTime])

  return uptime
}

// Hook to format a single uptime value (for external use)
export function formatUptimeValue(ms: number): string {
  return formatUptime(ms).formatted
}
