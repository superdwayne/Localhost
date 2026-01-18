import { z } from 'zod'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export const PortInfoSchema = z.object({
  port: z.number(),
  pid: z.number(),
  process: z.string(),
  command: z.string().optional(),
})

export type PortInfo = z.infer<typeof PortInfoSchema>

export const PortInfoArraySchema = z.array(PortInfoSchema)

// Common dev ports to scan
const TARGET_PORTS = [
  // 3000-3010
  3000, 3001, 3002, 3003, 3004, 3005, 3006, 3007, 3008, 3009, 3010,
  // 4000-4010
  4000, 4001, 4002, 4003, 4004, 4005, 4006, 4007, 4008, 4009, 4010,
  // 5000-5010
  5000, 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010,
  // Specific ports
  5173, 5174, 8000, 8080, 8888,
]

interface LsofEntry {
  port: number
  pid: number
  process: string
  command?: string
}

function parseLsofOutput(output: string): LsofEntry[] {
  const entries: LsofEntry[] = []
  const lines = output.trim().split('\n')

  for (const line of lines) {
    // lsof output format: COMMAND PID USER FD TYPE DEVICE SIZE/OFF NODE NAME
    // Example: node    1234 user   23u  IPv4 0x... 0t0  TCP *:3000 (LISTEN)
    const parts = line.trim().split(/\s+/)
    if (parts.length < 9) continue

    const [command, pidStr, , , , , , , name] = parts

    // Extract port from NAME field (e.g., "*:3000" or "localhost:3000")
    const portMatch = name.match(/:(\d+)$/)
    if (!portMatch) continue

    const port = parseInt(portMatch[1], 10)
    const pid = parseInt(pidStr, 10)

    if (isNaN(port) || isNaN(pid)) continue

    // Only include ports we're interested in
    if (!TARGET_PORTS.includes(port)) continue

    // Avoid duplicates (same port can appear multiple times)
    if (!entries.some((e) => e.port === port)) {
      entries.push({
        port,
        pid,
        process: command,
        command: command,
      })
    }
  }

  return entries
}

export async function scanPorts(): Promise<PortInfo[]> {
  try {
    // Run lsof to find listening ports on macOS
    const { stdout } = await execAsync('lsof -i -P -n | grep LISTEN', {
      timeout: 10000, // 10 second timeout
    })

    const entries = parseLsofOutput(stdout)

    // Validate with Zod
    const result = PortInfoArraySchema.safeParse(entries)
    if (!result.success) {
      console.error('Port data validation failed:', result.error)
      return []
    }

    return result.data
  } catch (error) {
    // Handle common errors gracefully
    if (error instanceof Error) {
      // grep returns exit code 1 when no matches found - this is not an error
      if (error.message.includes('Command failed') && error.message.includes('grep')) {
        return []
      }
      // Permission issues or lsof not available
      console.error('Port scanning error:', error.message)
    }
    return []
  }
}

// Get full command for a specific PID (optional enhancement)
export async function getProcessCommand(pid: number): Promise<string | undefined> {
  try {
    const { stdout } = await execAsync(`ps -p ${pid} -o command=`, {
      timeout: 5000,
    })
    return stdout.trim() || undefined
  } catch {
    return undefined
  }
}
