// SSH connection detection and types
// NOTE: This file contains both client-safe types and server-side detection logic

import { z } from 'zod'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

// === CLIENT-SAFE TYPES AND SCHEMAS ===

// Tunnel direction: local forward (-L) or remote forward (-R)
export type TunnelDirection = 'local' | 'remote'

// SSH tunnel/port forward mapping
export const SSHTunnelSchema = z.object({
  localPort: z.number(),
  remoteHost: z.string(),
  remotePort: z.number(),
  direction: z.enum(['local', 'remote']),
})

export type SSHTunnel = z.infer<typeof SSHTunnelSchema>

// SSH connection info
export const SSHConnectionSchema = z.object({
  pid: z.number(),
  remoteHost: z.string(),
  remoteUser: z.string().optional(),
  remotePort: z.number().optional(), // SSH port (usually 22)
  localPort: z.number().optional(), // Local bound port if any
  tunnels: z.array(SSHTunnelSchema),
  startTime: z.string().optional(),
  uptime: z.string().optional(),
  command: z.string(),
  remoteIp: z.string().optional(),
})

export type SSHConnection = z.infer<typeof SSHConnectionSchema>

export const SSHConnectionArraySchema = z.array(SSHConnectionSchema)

// === SERVER-SIDE DETECTION LOGIC ===

// Processes to exclude from SSH detection
const SSH_EXCLUDE_PROCESSES = new Set([
  'ssh-agent',
  'ssh-add',
  'sshd',
  'ssh-keygen',
  'ssh-keyscan',
  'ssh-copy-id',
])

// Parse SSH command to extract tunnels
function parseTunnels(command: string): SSHTunnel[] {
  const tunnels: SSHTunnel[] = []

  // Match -L localport:remotehost:remoteport (local forward)
  const localForwardRegex = /-L\s*(\d+):([^:\s]+):(\d+)/g
  let match
  while ((match = localForwardRegex.exec(command)) !== null) {
    tunnels.push({
      localPort: parseInt(match[1], 10),
      remoteHost: match[2],
      remotePort: parseInt(match[3], 10),
      direction: 'local',
    })
  }

  // Match -R remoteport:localhost:localport (remote forward)
  const remoteForwardRegex = /-R\s*(\d+):([^:\s]+):(\d+)/g
  while ((match = remoteForwardRegex.exec(command)) !== null) {
    tunnels.push({
      localPort: parseInt(match[3], 10),
      remoteHost: match[2],
      remotePort: parseInt(match[1], 10),
      direction: 'remote',
    })
  }

  return tunnels
}

// Parse user@host from SSH command
function parseUserHost(command: string): { user?: string; host: string } | null {
  // Remove flags and their arguments first
  const cleanCmd = command
    .replace(/-[LRDNfnqTtVvXxYy]\s*\S*/g, '') // Remove flag with argument
    .replace(/-[LRDNfnqTtVvXxYy]/g, '') // Remove standalone flags
    .replace(/-p\s*\d+/g, '') // Remove -p port
    .replace(/-i\s*\S+/g, '') // Remove -i identity file
    .replace(/-o\s*\S+/g, '') // Remove -o options
    .trim()

  // Find user@host or just host pattern
  const parts = cleanCmd.split(/\s+/)
  for (const part of parts) {
    // Skip if it looks like a command or path
    if (part.startsWith('-') || part.startsWith('/') || part === 'ssh') continue

    // Check for user@host pattern
    const userHostMatch = part.match(/^([^@]+)@(.+)$/)
    if (userHostMatch) {
      return { user: userHostMatch[1], host: userHostMatch[2] }
    }

    // If it looks like a hostname (contains . or is simple alphanumeric)
    if (part.includes('.') || /^[a-zA-Z0-9-]+$/.test(part)) {
      return { host: part }
    }
  }

  return null
}

// Calculate human-readable uptime from start time
function calculateUptime(startTime: string): string {
  try {
    const start = new Date(startTime)
    const now = new Date()
    const diffMs = now.getTime() - start.getTime()

    const seconds = Math.floor(diffMs / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) {
      return `${days}d ${hours % 24}h`
    } else if (hours > 0) {
      return `${hours}h ${minutes % 60}m`
    } else if (minutes > 0) {
      return `${minutes}m`
    } else {
      return `${seconds}s`
    }
  } catch {
    return 'unknown'
  }
}

// Get process start time
async function getProcessStartTime(pid: number): Promise<string | undefined> {
  try {
    const { stdout } = await execAsync(`ps -p ${pid} -o lstart=`, {
      timeout: 5000,
    })
    return stdout.trim() || undefined
  } catch {
    return undefined
  }
}

// Get remote IP from lsof for a PID
async function getRemoteIp(pid: number): Promise<string | undefined> {
  try {
    const { stdout } = await execAsync(`lsof -p ${pid} -i | grep -E 'IPv[46]' | grep ESTABLISHED`, {
      timeout: 5000,
    })
    // Format: ssh PID user 3u IPv4 ... TCP host:port->remote:port (ESTABLISHED)
    const match = stdout.match(/->([^:]+):/)
    return match ? match[1] : undefined
  } catch {
    return undefined
  }
}

// Scan for active SSH connections
export async function scanSSHConnections(): Promise<SSHConnection[]> {
  try {
    // Find SSH client processes (not daemons, agents, etc.)
    const { stdout } = await execAsync(
      `ps aux | grep -E '[s]sh\\s+-|[s]sh\\s+[^-]' | grep -v grep`,
      { timeout: 10000 }
    )

    const lines = stdout.trim().split('\n').filter(Boolean)
    const connections: SSHConnection[] = []

    for (const line of lines) {
      const parts = line.trim().split(/\s+/)
      if (parts.length < 11) continue

      const pid = parseInt(parts[1], 10)
      if (isNaN(pid)) continue

      // Get the full command (everything from column 11 onwards)
      const command = parts.slice(10).join(' ')

      // Skip excluded processes
      const processName = parts[10].split('/').pop() || ''
      if (SSH_EXCLUDE_PROCESSES.has(processName)) continue

      // Must be an actual ssh command
      if (!command.includes('ssh')) continue

      // Parse user@host
      const userHost = parseUserHost(command)
      if (!userHost) continue

      // Parse tunnels from command
      const tunnels = parseTunnels(command)

      // Get additional info
      const [startTime, remoteIp] = await Promise.all([
        getProcessStartTime(pid),
        getRemoteIp(pid),
      ])

      const uptime = startTime ? calculateUptime(startTime) : undefined

      connections.push({
        pid,
        remoteHost: userHost.host,
        remoteUser: userHost.user,
        tunnels,
        startTime,
        uptime,
        command,
        remoteIp,
      })
    }

    // Validate with Zod
    const result = SSHConnectionArraySchema.safeParse(connections)
    if (!result.success) {
      console.error('SSH connection validation failed:', result.error)
      return []
    }

    return result.data
  } catch (error) {
    // grep returns exit code 1 when no matches
    if (error instanceof Error && error.message.includes('Command failed')) {
      return []
    }
    console.error('SSH scanning error:', error)
    return []
  }
}
