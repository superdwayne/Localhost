import { NextResponse } from 'next/server'
import { z } from 'zod'
import { scanSSHConnections, SSHConnectionArraySchema } from '@/lib/ssh'

// Response schema for successful SSH data
const SSHResponseSchema = z.object({
  success: z.literal(true),
  data: SSHConnectionArraySchema,
})

// Response schema for errors
const ErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
})

export type SSHResponse = z.infer<typeof SSHResponseSchema>
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>

export async function GET() {
  try {
    const connections = await scanSSHConnections()

    // Validate response data with Zod
    const response: SSHResponse = {
      success: true,
      data: connections,
    }

    const validated = SSHResponseSchema.safeParse(response)
    if (!validated.success) {
      console.error('Response validation failed:', validated.error)
      return NextResponse.json(
        { success: false, error: 'Invalid response data' } satisfies ErrorResponse,
        { status: 500 }
      )
    }

    return NextResponse.json(validated.data, { status: 200 })
  } catch (error) {
    console.error('SSH scanning failed:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      { success: false, error: errorMessage } satisfies ErrorResponse,
      { status: 500 }
    )
  }
}
