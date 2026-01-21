// Client-safe types and utilities for port management
// This file can be imported in both client and server components

import { z } from 'zod'

// Service categories for grouping
export type ServiceCategory = 'frontend' | 'backend' | 'database' | 'tool' | 'ssh' | 'other'

export const PortInfoSchema = z.object({
  port: z.number(),
  pid: z.number(),
  process: z.string(),
  command: z.string().optional(),
  fullCommand: z.string().optional(),
  detectedName: z.string().optional(),
  detectedType: z.string().optional(),
  serviceCategory: z.enum(['frontend', 'backend', 'database', 'tool', 'ssh', 'other']).optional(),
  workingDirectory: z.string().optional(),
  projectName: z.string().optional(),
  memoryUsage: z.string().optional(),
  cpuUsage: z.string().optional(),
  startTime: z.string().optional(),
  user: z.string().optional(),
})

export type PortInfo = z.infer<typeof PortInfoSchema>

export const PortInfoArraySchema = z.array(PortInfoSchema)

// === PROJECT GROUPING UTILITIES ===

export interface ProjectGroup {
  projectName: string
  workingDirectory: string | undefined
  services: PortInfo[]
  categories: ServiceCategory[]
  hasMultipleCategories: boolean
}

// Group ports by their working directory into project groups
export function groupPortsByProject(ports: PortInfo[]): {
  groups: ProjectGroup[]
  ungrouped: PortInfo[]
} {
  const directoryMap = new Map<string, PortInfo[]>()
  const ungrouped: PortInfo[] = []

  // Group by working directory
  for (const port of ports) {
    const dir = port.workingDirectory
    if (dir) {
      const existing = directoryMap.get(dir) || []
      existing.push(port)
      directoryMap.set(dir, existing)
    } else {
      ungrouped.push(port)
    }
  }

  // Create project groups
  const groups: ProjectGroup[] = []
  
  for (const [directory, services] of directoryMap.entries()) {
    // Only create a group if there are multiple services
    if (services.length >= 2) {
      const categories = [...new Set(services.map(s => s.serviceCategory).filter((c): c is ServiceCategory => c !== undefined))]
      const projectName = services[0]?.projectName || directory.split('/').pop() || 'Unknown'
      
      groups.push({
        projectName,
        workingDirectory: directory,
        services: services.sort((a, b) => a.port - b.port),
        categories,
        hasMultipleCategories: categories.length > 1 && 
          (categories.includes('frontend') && (categories.includes('backend') || categories.includes('database')))
      })
    } else {
      // Single service from this directory, treat as ungrouped
      ungrouped.push(...services)
    }
  }

  // Sort groups by project name
  groups.sort((a, b) => a.projectName.localeCompare(b.projectName))

  return { groups, ungrouped }
}

// Get category display info
export const CATEGORY_INFO: Record<ServiceCategory, { label: string; color: string; icon: string }> = {
  frontend: { label: 'Frontend', color: '#22d3ee', icon: 'layout' },
  backend: { label: 'Backend', color: '#a78bfa', icon: 'server' },
  database: { label: 'Database', color: '#fbbf24', icon: 'database' },
  tool: { label: 'Tool', color: '#34d399', icon: 'wrench' },
  ssh: { label: 'SSH', color: '#8b5cf6', icon: 'terminal' },
  other: { label: 'Other', color: '#71717a', icon: 'box' },
}
