// WebSocket client manager for connecting to the localhost agent

import { z } from 'zod'
import { PortInfoSchema, type PortInfo } from '@/lib/ports-client'

// === Protocol Types (matches agent's protocol.ts) ===

const AGENT_PORT = 9876
const PING_INTERVAL_MS = 30000
const INITIAL_RECONNECT_DELAY_MS = 1000
const MAX_RECONNECT_DELAY_MS = 30000

// SSH Connection Types (matches agent's protocol.ts)
export const SSHTunnelSchema = z.object({
  localPort: z.number(),
  remoteHost: z.string(),
  remotePort: z.number(),
  direction: z.enum(['local', 'remote']),
})

export type SSHTunnel = z.infer<typeof SSHTunnelSchema>

export const SSHConnectionSchema = z.object({
  pid: z.number(),
  remoteHost: z.string(),
  remoteUser: z.string().optional(),
  remotePort: z.number().optional(),
  localPort: z.number().optional(),
  tunnels: z.array(SSHTunnelSchema),
  startTime: z.string().optional(),
  uptime: z.string().optional(),
  command: z.string(),
  remoteIp: z.string().optional(),
})

export type SSHConnection = z.infer<typeof SSHConnectionSchema>

// Server -> Client messages
const PortsMessageSchema = z.object({
  type: z.literal('ports'),
  data: z.array(PortInfoSchema),
  timestamp: z.number(),
})

const SSHMessageSchema = z.object({
  type: z.literal('ssh'),
  data: z.array(SSHConnectionSchema),
  timestamp: z.number(),
})

const KillResultMessageSchema = z.object({
  type: z.literal('kill_result'),
  success: z.boolean(),
  message: z.string(),
  pid: z.number(),
})

const PongMessageSchema = z.object({
  type: z.literal('pong'),
  timestamp: z.number(),
})

const ServerMessageSchema = z.discriminatedUnion('type', [
  PortsMessageSchema,
  SSHMessageSchema,
  KillResultMessageSchema,
  PongMessageSchema,
])

type ServerMessage = z.infer<typeof ServerMessageSchema>
type KillResultMessage = z.infer<typeof KillResultMessageSchema>

// === Connection State ===

export type AgentStatus = 'disconnected' | 'connecting' | 'connected'

export interface AgentConnectionState {
  status: AgentStatus
  ports: PortInfo[]
  sshConnections: SSHConnection[]
  lastUpdate: number | null
  lastSSHUpdate: number | null
  error: string | null
}

type StateListener = (state: AgentConnectionState) => void
type KillResultListener = (result: KillResultMessage) => void

// === Connection Manager ===

class AgentConnection {
  private ws: WebSocket | null = null
  private pingInterval: ReturnType<typeof setInterval> | null = null
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null
  private reconnectDelay = INITIAL_RECONNECT_DELAY_MS
  private stateListeners = new Set<StateListener>()
  private killResultListeners = new Set<KillResultListener>()
  private intentionalClose = false

  private state: AgentConnectionState = {
    status: 'disconnected',
    ports: [],
    sshConnections: [],
    lastUpdate: null,
    lastSSHUpdate: null,
    error: null,
  }

  private updateState(partial: Partial<AgentConnectionState>) {
    this.state = { ...this.state, ...partial }
    this.notifyStateListeners()
  }

  private notifyStateListeners() {
    for (const listener of this.stateListeners) {
      listener(this.state)
    }
  }

  private notifyKillResult(result: KillResultMessage) {
    for (const listener of this.killResultListeners) {
      listener(result)
    }
  }

  subscribe(listener: StateListener): () => void {
    this.stateListeners.add(listener)
    // Immediately call with current state
    listener(this.state)
    return () => {
      this.stateListeners.delete(listener)
    }
  }

  onKillResult(listener: KillResultListener): () => void {
    this.killResultListeners.add(listener)
    return () => {
      this.killResultListeners.delete(listener)
    }
  }

  getState(): AgentConnectionState {
    return this.state
  }

  connect() {
    if (this.ws && this.state.status !== 'disconnected') {
      return
    }

    this.intentionalClose = false
    this.updateState({ status: 'connecting', error: null })

    try {
      this.ws = new WebSocket(`ws://localhost:${AGENT_PORT}`)

      this.ws.onopen = () => {
        console.log('[Agent] Connected')
        this.reconnectDelay = INITIAL_RECONNECT_DELAY_MS
        this.updateState({ status: 'connected', error: null })
        this.startPing()
      }

      this.ws.onmessage = (event) => {
        this.handleMessage(event.data as string)
      }

      this.ws.onclose = () => {
        console.log('[Agent] Connection closed')
        this.cleanup()
        if (!this.intentionalClose) {
          this.updateState({ status: 'disconnected' })
          this.scheduleReconnect()
        }
      }

      this.ws.onerror = (error) => {
        console.error('[Agent] Connection error:', error)
        this.updateState({ error: 'Connection failed' })
      }
    } catch (error) {
      console.error('[Agent] Failed to create WebSocket:', error)
      this.updateState({
        status: 'disconnected',
        error: error instanceof Error ? error.message : 'Connection failed',
      })
      this.scheduleReconnect()
    }
  }

  disconnect() {
    this.intentionalClose = true
    this.cleanup()
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout)
      this.reconnectTimeout = null
    }
    this.updateState({ status: 'disconnected', ports: [], sshConnections: [], lastUpdate: null, lastSSHUpdate: null })
  }

  private cleanup() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval)
      this.pingInterval = null
    }
    if (this.ws) {
      this.ws.onopen = null
      this.ws.onmessage = null
      this.ws.onclose = null
      this.ws.onerror = null
      if (this.ws.readyState === WebSocket.OPEN) {
        this.ws.close()
      }
      this.ws = null
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) return

    console.log(`[Agent] Reconnecting in ${this.reconnectDelay}ms...`)
    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null
      this.connect()
    }, this.reconnectDelay)

    // Exponential backoff
    this.reconnectDelay = Math.min(this.reconnectDelay * 2, MAX_RECONNECT_DELAY_MS)
  }

  private startPing() {
    this.pingInterval = setInterval(() => {
      this.send({ type: 'ping' })
    }, PING_INTERVAL_MS)
  }

  private handleMessage(data: string) {
    try {
      const parsed = JSON.parse(data)
      const result = ServerMessageSchema.safeParse(parsed)

      if (!result.success) {
        console.error('[Agent] Invalid message:', result.error)
        return
      }

      const message: ServerMessage = result.data

      switch (message.type) {
        case 'ports':
          this.updateState({
            ports: message.data,
            lastUpdate: message.timestamp,
          })
          break

        case 'ssh':
          this.updateState({
            sshConnections: message.data,
            lastSSHUpdate: message.timestamp,
          })
          break

        case 'kill_result':
          this.notifyKillResult(message)
          break

        case 'pong':
          // Heartbeat received, connection is alive
          break
      }
    } catch (error) {
      console.error('[Agent] Failed to parse message:', error)
    }
  }

  private send(message: { type: string; pid?: number }) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
    }
  }

  killProcess(pid: number): Promise<{ success: boolean; message: string }> {
    return new Promise((resolve) => {
      if (this.state.status !== 'connected') {
        resolve({ success: false, message: 'Agent not connected' })
        return
      }

      // Set up one-time listener for the kill result
      const unsubscribe = this.onKillResult((result) => {
        if (result.pid === pid) {
          unsubscribe()
          resolve({ success: result.success, message: result.message })
        }
      })

      // Send kill request
      this.send({ type: 'kill', pid })

      // Timeout after 10 seconds
      setTimeout(() => {
        unsubscribe()
        resolve({ success: false, message: 'Kill request timed out' })
      }, 10000)
    })
  }
}

// Singleton instance
let connection: AgentConnection | null = null

export function getAgentConnection(): AgentConnection {
  if (!connection) {
    connection = new AgentConnection()
  }
  return connection
}

// Check if we should use agent mode (when not running on localhost with API)
export function shouldUseAgentMode(): boolean {
  if (typeof window === 'undefined') return false

  // If we're on localhost:4000 (dev), use API mode
  // Otherwise, use agent mode (hosted dashboard)
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  const isDevPort = window.location.port === '4000'

  return !(isLocalhost && isDevPort)
}
