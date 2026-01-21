'use client'

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useAgentSSH, useIsAgentMode, useAgentConnection } from "@/lib/agent/hooks"
import type { SSHConnection } from "@/lib/ssh"

interface SSHSuccessResponse {
  success: true
  data: SSHConnection[]
}

interface SSHErrorResponse {
  success: false
  error: string
}

type SSHResponse = SSHSuccessResponse | SSHErrorResponse

interface DisconnectResponse {
  success: boolean
  message: string
}

async function fetchSSHConnections(): Promise<SSHConnection[]> {
  const response = await fetch("/api/ssh")

  if (!response.ok) {
    throw new Error(`Failed to fetch SSH connections: ${response.status}`)
  }

  const data: SSHResponse = await response.json()

  if (!data.success) {
    throw new Error(data.error)
  }

  return data.data
}

async function disconnectSSH(pid: number): Promise<DisconnectResponse> {
  const response = await fetch("/api/ssh/disconnect", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ pid }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || "Failed to disconnect SSH")
  }

  return data
}

/**
 * Hook to fetch SSH connections with auto-refresh
 * Uses WebSocket agent data when in agent mode, otherwise falls back to API
 */
export function useSSHQuery() {
  const isAgentMode = useIsAgentMode()
  const agent = useAgentSSH()

  // API-based query (disabled when in agent mode)
  const apiQuery = useQuery({
    queryKey: ["ssh"],
    queryFn: fetchSSHConnections,
    refetchInterval: 5000,
    enabled: !isAgentMode, // Disable API polling when using agent
  })

  // In agent mode, return agent data in the same shape as react-query
  if (isAgentMode) {
    return {
      data: agent.sshConnections,
      isLoading: agent.status === 'connecting',
      isError: false,
      error: null,
      refetch: () => Promise.resolve({ data: agent.sshConnections, isLoading: false, isError: false, error: null }),
      dataUpdatedAt: agent.lastUpdate ?? undefined,
    }
  }

  return apiQuery
}

/**
 * Hook to disconnect an SSH session
 * Uses agent's killProcess when in agent mode, otherwise uses API
 */
export function useDisconnectSSH() {
  const queryClient = useQueryClient()
  const isAgentMode = useIsAgentMode()
  const { killProcess } = useAgentConnection()

  // API-based mutation
  const apiMutation = useMutation({
    mutationFn: disconnectSSH,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ssh"] })
    },
  })

  // In agent mode, use WebSocket kill
  if (isAgentMode) {
    return {
      mutate: (pid: number) => {
        killProcess(pid)
      },
      mutateAsync: async (pid: number) => {
        return killProcess(pid)
      },
      isPending: false,
      isError: false,
      error: null,
    }
  }

  return apiMutation
}
