import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

// Request body validation schema
const DisconnectRequestSchema = z.object({
  pid: z.number().int().positive(),
})

// Response schemas
const SuccessResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
})

const ErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
})

export type DisconnectRequest = z.infer<typeof DisconnectRequestSchema>
export type SuccessResponse = z.infer<typeof SuccessResponseSchema>
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>

/**
 * Check if a process exists by PID
 */
function processExists(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

/**
 * Verify that a PID belongs to an SSH process
 */
async function isSSHProcess(pid: number): Promise<boolean> {
  try {
    const { stdout } = await execAsync(`ps -p ${pid} -o command=`, {
      timeout: 5000,
    })
    const command = stdout.trim().toLowerCase()
    // Must be an ssh command (not sshd, ssh-agent, etc.)
    return command.includes('ssh ') || command.startsWith('ssh')
  } catch {
    return false
  }
}

/**
 * Wait for a specified time
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * POST /api/ssh/disconnect
 * Disconnects an SSH session by PID using SIGTERM
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json()

    // Validate request with Zod
    const validation = DisconnectRequestSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid request: ${validation.error.message}`,
        } satisfies ErrorResponse,
        { status: 400 }
      )
    }

    const { pid } = validation.data

    // Check if process exists
    if (!processExists(pid)) {
      return NextResponse.json(
        { success: false, error: `Process with PID ${pid} not found` } satisfies ErrorResponse,
        { status: 404 }
      )
    }

    // Verify it's an SSH process (security check)
    const isSSH = await isSSHProcess(pid)
    if (!isSSH) {
      return NextResponse.json(
        { success: false, error: `Process ${pid} is not an SSH connection` } satisfies ErrorResponse,
        { status: 400 }
      )
    }

    try {
      // Use SIGTERM for graceful disconnect
      process.kill(pid, 'SIGTERM')

      // Wait for the connection to close
      await sleep(500)

      // Check if disconnected
      if (!processExists(pid)) {
        return NextResponse.json(
          { success: true, message: `SSH connection ${pid} disconnected` } satisfies SuccessResponse,
          { status: 200 }
        )
      }

      // Wait a bit more
      await sleep(1000)

      if (!processExists(pid)) {
        return NextResponse.json(
          { success: true, message: `SSH connection ${pid} disconnected` } satisfies SuccessResponse,
          { status: 200 }
        )
      }

      // Force kill if still alive
      process.kill(pid, 'SIGKILL')
      await sleep(300)

      if (!processExists(pid)) {
        return NextResponse.json(
          { success: true, message: `SSH connection ${pid} force disconnected` } satisfies SuccessResponse,
          { status: 200 }
        )
      }

      return NextResponse.json(
        { success: false, error: `Failed to disconnect SSH connection ${pid}` } satisfies ErrorResponse,
        { status: 500 }
      )
    } catch (killError) {
      const error = killError as NodeJS.ErrnoException
      if (error.code === 'EPERM') {
        return NextResponse.json(
          { success: false, error: `Permission denied: cannot disconnect SSH ${pid}` } satisfies ErrorResponse,
          { status: 500 }
        )
      }
      if (error.code === 'ESRCH') {
        return NextResponse.json(
          { success: true, message: `SSH connection ${pid} already disconnected` } satisfies SuccessResponse,
          { status: 200 }
        )
      }
      throw killError
    }
  } catch (error) {
    console.error('SSH disconnect failed:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      { success: false, error: `Failed to disconnect: ${errorMessage}` } satisfies ErrorResponse,
      { status: 500 }
    )
  }
}
