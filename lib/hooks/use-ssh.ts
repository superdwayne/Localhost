'use client'

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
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
 */
export function useSSHQuery() {
  return useQuery({
    queryKey: ["ssh"],
    queryFn: fetchSSHConnections,
    refetchInterval: 5000, // Auto-refresh every 5s (matching ports)
  })
}

/**
 * Hook to disconnect an SSH session
 */
export function useDisconnectSSH() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: disconnectSSH,
    onSuccess: () => {
      // Invalidate and refetch SSH connections
      queryClient.invalidateQueries({ queryKey: ["ssh"] })
    },
  })
}
