'use client'

// React hooks for agent connection

import { useState, useEffect, useCallback, useSyncExternalStore } from 'react'
import {
  getAgentConnection,
  shouldUseAgentMode,
  type AgentStatus,
  type AgentConnectionState,
  type SSHConnection,
} from './connection'
import type { PortInfo } from '@/lib/ports-client'

// Hook to subscribe to agent connection state
export function useAgentConnection() {
  const connection = getAgentConnection()

  const state = useSyncExternalStore(
    (callback) => connection.subscribe(callback),
    () => connection.getState(),
    () => connection.getState()
  )

  // Auto-connect when in agent mode
  useEffect(() => {
    if (shouldUseAgentMode()) {
      connection.connect()
    }
    return () => {
      // Don't disconnect on unmount - keep connection alive
    }
  }, [])

  const killProcess = useCallback(
    async (pid: number) => {
      return connection.killProcess(pid)
    },
    []
  )

  return {
    status: state.status,
    ports: state.ports,
    sshConnections: state.sshConnections,
    lastUpdate: state.lastUpdate,
    lastSSHUpdate: state.lastSSHUpdate,
    error: state.error,
    killProcess,
    connect: () => connection.connect(),
    disconnect: () => connection.disconnect(),
  }
}

// Hook to get just SSH connections from agent
export function useAgentSSH() {
  const connection = getAgentConnection()

  const state = useSyncExternalStore(
    (callback) => connection.subscribe(callback),
    () => connection.getState(),
    () => connection.getState()
  )

  return {
    sshConnections: state.sshConnections,
    lastUpdate: state.lastSSHUpdate,
    status: state.status,
  }
}

// Hook to get just the agent status (lightweight)
export function useAgentStatus(): AgentStatus {
  const connection = getAgentConnection()

  return useSyncExternalStore(
    (callback) => connection.subscribe(callback),
    () => connection.getState().status,
    () => 'disconnected' as AgentStatus
  )
}

// Hook to check if we're in agent mode
export function useIsAgentMode(): boolean {
  const [isAgentMode, setIsAgentMode] = useState(false)

  useEffect(() => {
    setIsAgentMode(shouldUseAgentMode())
  }, [])

  return isAgentMode
}

// Combined hook that provides unified interface for ports (agent or API mode)
export interface UsePortsResult {
  ports: PortInfo[]
  isLoading: boolean
  error: string | null
  refetch: () => void
  agentStatus: AgentStatus | null
  isAgentMode: boolean
}
