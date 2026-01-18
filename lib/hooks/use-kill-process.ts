import { useMutation, useQueryClient } from "@tanstack/react-query"

interface KillProcessResponse {
  success: boolean
  message: string
}

async function killProcess(pid: number): Promise<KillProcessResponse> {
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

  return useMutation({
    mutationFn: killProcess,
    onSuccess: () => {
      // Invalidate and refetch ports query
      queryClient.invalidateQueries({ queryKey: ["ports"] })
    },
  })
}
