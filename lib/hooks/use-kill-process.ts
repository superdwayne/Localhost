'use client'

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useIsAgentMode, useAgentConnection } from "@/lib/agent/hooks"

interface KillProcessResponse {
  success: boolean
  message: string
}

async function killProcessApi(pid: number): Promise<KillProcessResponse> {
  const response = await fetch("/api/ports/kill", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ pid }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || "Failed to kill process")
  }

  return data
}

export function useKillProcess() {
  const queryClient = useQueryClient()
  const isAgentMode = useIsAgentMode()
  const { killProcess: killProcessAgent } = useAgentConnection()

  return useMutation({
    mutationFn: async (pid: number): Promise<KillProcessResponse> => {
      if (isAgentMode) {
        // Use agent's WebSocket kill
        const result = await killProcessAgent(pid)
        if (!result.success) {
          throw new Error(result.message)
        }
        return result
      }
      // Use API kill
      return killProcessApi(pid)
    },
    onSuccess: () => {
      // In API mode, invalidate and refetch ports query
      if (!isAgentMode) {
        queryClient.invalidateQueries({ queryKey: ["ports"] })
      }
      // In agent mode, the WebSocket will automatically receive updated ports
    },
  })
}
