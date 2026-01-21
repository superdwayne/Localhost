import { z } from 'zod'

// === Port Info Schema (matches web app's PortInfo) ===

export const ServiceCategorySchema = z.enum(['frontend', 'backend', 'database', 'tool', 'other'])
export type ServiceCategory = z.infer<typeof ServiceCategorySchema>

export const PortInfoSchema = z.object({
  port: z.number(),
  pid: z.number(),
  process: z.string(),
  command: z.string().optional(),
  fullCommand: z.string().optional(),
  detectedName: z.string().optional(),
  detectedType: z.string().optional(),
  serviceCategory: ServiceCategorySchema.optional(),
  workingDirectory: z.string().optional(),
  projectName: z.string().optional(),
  memoryUsage: z.string().optional(),
  cpuUsage: z.string().optional(),
  startTime: z.string().optional(),
  user: z.string().optional(),
})

export type PortInfo = z.infer<typeof PortInfoSchema>

// === SSH Connection Schema ===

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

export const SSHConnectionArraySchema = z.array(SSHConnectionSchema)

// === Server -> Client Messages ===

export const PortsMessageSchema = z.object({
  type: z.literal('ports'),
  data: z.array(PortInfoSchema),
  timestamp: z.number(),
})

export const SSHMessageSchema = z.object({
  type: z.literal('ssh'),
  data: z.array(SSHConnectionSchema),
  timestamp: z.number(),
})

export type SSHMessage = z.infer<typeof SSHMessageSchema>

export const KillResultMessageSchema = z.object({
  type: z.literal('kill_result'),
  success: z.boolean(),
  message: z.string(),
  pid: z.number(),
})

export const PongMessageSchema = z.object({
  type: z.literal('pong'),
  timestamp: z.number(),
})

export const ServerMessageSchema = z.discriminatedUnion('type', [
  PortsMessageSchema,
  SSHMessageSchema,
  KillResultMessageSchema,
  PongMessageSchema,
])

export type PortsMessage = z.infer<typeof PortsMessageSchema>
export type KillResultMessage = z.infer<typeof KillResultMessageSchema>
export type PongMessage = z.infer<typeof PongMessageSchema>
export type ServerMessage = z.infer<typeof ServerMessageSchema>

// === Client -> Server Messages ===

export const KillRequestSchema = z.object({
  type: z.literal('kill'),
  pid: z.number(),
})

export const PingRequestSchema = z.object({
  type: z.literal('ping'),
})

export const ClientMessageSchema = z.discriminatedUnion('type', [
  KillRequestSchema,
  PingRequestSchema,
])

export type KillRequest = z.infer<typeof KillRequestSchema>
export type PingRequest = z.infer<typeof PingRequestSchema>
export type ClientMessage = z.infer<typeof ClientMessageSchema>

// === Constants ===

export const AGENT_PORT = 9876
export const SCAN_INTERVAL_MS = 3000
export const PING_INTERVAL_MS = 30000
