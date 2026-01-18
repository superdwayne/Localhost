import { useQuery } from "@tanstack/react-query"
import type { PortInfo } from "@/lib/ports"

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

export function usePortsQuery() {
  return useQuery({
    queryKey: ["ports"],
    queryFn: fetchPorts,
    refetchInterval: 5000, // Auto-refresh every 5s
  })
}
