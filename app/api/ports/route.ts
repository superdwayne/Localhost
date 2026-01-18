import { NextResponse } from 'next/server'
import { z } from 'zod'
import { scanPorts, PortInfoArraySchema } from '@/lib/ports'

// Response schema for successful port data
const PortsResponseSchema = z.object({
  success: z.literal(true),
  data: PortInfoArraySchema,
})

// Response schema for errors
const ErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
})

export type PortsResponse = z.infer<typeof PortsResponseSchema>
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>

export async function GET() {
  try {
    const ports = await scanPorts()

    // Validate response data with Zod
    const response: PortsResponse = {
      success: true,
      data: ports,
    }

    const validated = PortsResponseSchema.safeParse(response)
    if (!validated.success) {
      console.error('Response validation failed:', validated.error)
      return NextResponse.json(
        { success: false, error: 'Invalid response data' } satisfies ErrorResponse,
        { status: 500 }
      )
    }

    return NextResponse.json(validated.data, { status: 200 })
  } catch (error) {
    console.error('Port scanning failed:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      { success: false, error: errorMessage } satisfies ErrorResponse,
      { status: 500 }
    )
  }
}
