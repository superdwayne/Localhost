import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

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
 * POST /api/ports/kill
 * Kills a process by PID using SIGTERM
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

    // Kill the process with SIGTERM (graceful shutdown)
    try {
      process.kill(pid, 'SIGTERM')

      return NextResponse.json(
        { success: true, message: `Process ${pid} killed successfully` } satisfies SuccessResponse,
        { status: 200 }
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
        return NextResponse.json(
          { success: false, error: `Process with PID ${pid} not found` } satisfies ErrorResponse,
          { status: 404 }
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
