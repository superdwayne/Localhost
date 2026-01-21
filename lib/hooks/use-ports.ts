'use client'

import { useQuery } from "@tanstack/react-query"
import { useState, useEffect } from "react"
import type { PortInfo } from "@/lib/ports-client"
import { useAgentConnection, useIsAgentMode } from "@/lib/agent/hooks"
import type { AgentStatus } from "@/lib/agent/connection"

interface PortsSuccessResponse {
  success: true
  data: PortInfo[]
}

interface PortsErrorResponse {
  success: false
  error: string
}

type PortsResponse = PortsSuccessResponse | PortsErrorResponse

async function fetchPorts(): Promise<PortInfo[]> {
  const response = await fetch("/api/ports")

  if (!response.ok) {
    throw new Error(`Failed to fetch ports: ${response.status}`)
  }

  const data: PortsResponse = await response.json()

  if (!data.success) {
    throw new Error(data.error)
  }

  return data.data
}

// API-based hook (for local development)
export function usePortsQueryApi(enabled: boolean = true) {
  return useQuery({
    queryKey: ["ports"],
    queryFn: fetchPorts,
    refetchInterval: 5000, // Auto-refresh every 5s
    enabled, // Disable when in agent mode
  })
}

// Unified hook that uses either API or agent based on mode
export function usePortsQuery() {
  const isAgentMode = useIsAgentMode()
  const agent = useAgentConnection()
  const apiQuery = usePortsQueryApi(!isAgentMode) // Disable API in agent mode

  // In agent mode, use WebSocket data
  if (isAgentMode) {
    return {
      data: agent.ports,
      isLoading: agent.status === 'connecting' && agent.ports.length === 0,
      error: agent.error ? new Error(agent.error) : null,
      refetch: () => agent.connect(),
      agentStatus: agent.status as AgentStatus,
      isAgentMode: true,
    }
  }

  // In local dev mode, use API
  return {
    data: apiQuery.data,
    isLoading: apiQuery.isLoading,
    error: apiQuery.error,
    refetch: apiQuery.refetch,
    agentStatus: null as AgentStatus | null,
    isAgentMode: false,
  }
}
