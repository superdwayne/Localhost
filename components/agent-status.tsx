'use client'

import { cn } from '@/lib/utils'
import { Wifi, WifiOff, Loader2 } from 'lucide-react'
import type { AgentStatus } from '@/lib/agent/connection'

interface AgentStatusIndicatorProps {
  status: AgentStatus
  className?: string
  showLabel?: boolean
}

export function AgentStatusIndicator({
  status,
  className,
  showLabel = true,
}: AgentStatusIndicatorProps) {
  const config = {
    connected: {
      icon: Wifi,
      label: 'Agent connected',
      color: '#22c55e', // green
      bgColor: 'rgba(34, 197, 94, 0.1)',
      borderColor: 'rgba(34, 197, 94, 0.3)',
      animate: false,
    },
    connecting: {
      icon: Loader2,
      label: 'Connecting...',
      color: '#eab308', // yellow
      bgColor: 'rgba(234, 179, 8, 0.1)',
      borderColor: 'rgba(234, 179, 8, 0.3)',
      animate: true,
    },
    disconnected: {
      icon: WifiOff,
      label: 'Agent offline',
      color: '#ef4444', // red
      bgColor: 'rgba(239, 68, 68, 0.1)',
      borderColor: 'rgba(239, 68, 68, 0.3)',
      animate: false,
    },
  }

  const { icon: Icon, label, color, bgColor, borderColor, animate } = config[status]

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium',
        'backdrop-blur-sm border transition-all duration-300',
        className
      )}
      style={{
        backgroundColor: bgColor,
        borderColor: borderColor,
        color: color,
      }}
    >
      <Icon
        className={cn('h-3.5 w-3.5', animate && 'animate-spin')}
        style={{ color }}
      />
      {showLabel && <span>{label}</span>}
    </div>
  )
}

// Compact version for header
export function AgentStatusBadge({
  status,
  className,
}: {
  status: AgentStatus
  className?: string
}) {
  const colors = {
    connected: '#22c55e',
    connecting: '#eab308',
    disconnected: '#ef4444',
  }

  return (
    <div
      className={cn('relative flex items-center gap-1.5', className)}
      title={`Agent ${status}`}
    >
      <div className="relative">
        {status === 'connected' && (
          <span
            className="absolute inset-0 rounded-full animate-ping opacity-40"
            style={{ backgroundColor: colors[status] }}
          />
        )}
        <span
          className={cn(
            'relative block w-2 h-2 rounded-full',
            status === 'connecting' && 'animate-pulse'
          )}
          style={{ backgroundColor: colors[status] }}
        />
      </div>
      <span className="text-[10px] uppercase tracking-widest text-stone-400">
        {status === 'connected' ? 'Live' : status === 'connecting' ? 'Connecting' : 'Offline'}
      </span>
    </div>
  )
}
