import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

// Request body validation schema
const KillRequestSchema = z.object({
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

export type KillRequest = z.infer<typeof KillRequestSchema>
export type SuccessResponse = z.infer<typeof SuccessResponseSchema>
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>

/**
 * Check if a process exists by PID
 */
function processExists(pid: number): boolean {
  try {
    // Sending signal 0 checks if process exists without killing it
    process.kill(pid, 0)
    return true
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
 * Kill process and all its children using pkill
 * This is more reliable for killing process trees (npm scripts, etc.)
 */
async function killProcessTree(pid: number): Promise<void> {
  try {
    // First, try to kill the entire process group
    // The negative PID sends signal to the process group
    await execAsync(`pkill -TERM -P ${pid} 2>/dev/null || true`)
    await execAsync(`kill -TERM ${pid} 2>/dev/null || true`)
  } catch {
    // Ignore errors, we'll check if process died
  }
}

/**
 * Force kill process and all its children
 */
async function forceKillProcessTree(pid: number): Promise<void> {
  try {
    await execAsync(`pkill -KILL -P ${pid} 2>/dev/null || true`)
    await execAsync(`kill -KILL ${pid} 2>/dev/null || true`)
  } catch {
    // Ignore errors
  }
}

/**
 * POST /api/ports/kill
 * Kills a process by PID using SIGTERM, then SIGKILL if needed
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json()

    // Validate request with Zod
    const validation = KillRequestSchema.safeParse(body)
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

    try {
      // Step 1: Try graceful shutdown with SIGTERM (kill process tree)
      await killProcessTree(pid)
      
      // Wait a bit for graceful shutdown
      await sleep(500)
      
      // Check if process is still alive
      if (!processExists(pid)) {
        return NextResponse.json(
          { success: true, message: `Process ${pid} terminated gracefully` } satisfies SuccessResponse,
          { status: 200 }
        )
      }
      
      // Wait a bit more
      await sleep(1000)
      
      if (!processExists(pid)) {
        return NextResponse.json(
          { success: true, message: `Process ${pid} terminated gracefully` } satisfies SuccessResponse,
          { status: 200 }
        )
      }
      
      // Step 2: Process is stubborn, use SIGKILL (force kill)
      await forceKillProcessTree(pid)
      
      // Wait for force kill to take effect
      await sleep(500)
      
      // Final check
      if (!processExists(pid)) {
        return NextResponse.json(
          { success: true, message: `Process ${pid} force killed` } satisfies SuccessResponse,
          { status: 200 }
        )
      }
      
      // If still alive, it might be a zombie or permission issue
      return NextResponse.json(
        { success: false, error: `Process ${pid} could not be killed. It may require elevated permissions.` } satisfies ErrorResponse,
        { status: 500 }
      )
      
    } catch (killError) {
      // Handle specific kill errors
      const error = killError as NodeJS.ErrnoException
      if (error.code === 'EPERM') {
        return NextResponse.json(
          { success: false, error: `Permission denied: cannot kill process ${pid}` } satisfies ErrorResponse,
          { status: 500 }
        )
      }
      if (error.code === 'ESRCH') {
        // Process already gone, that's fine
        return NextResponse.json(
          { success: true, message: `Process ${pid} is no longer running` } satisfies SuccessResponse,
          { status: 200 }
        )
      }

      throw killError
    }
  } catch (error) {
    console.error('Kill process failed:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      { success: false, error: `Failed to kill process: ${errorMessage}` } satisfies ErrorResponse,
      { status: 500 }
    )
  }
}
