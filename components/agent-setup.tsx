'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Terminal, Copy, Check, RefreshCw } from 'lucide-react'
import { useAgentConnection } from '@/lib/agent/hooks'

interface AgentSetupProps {
  className?: string
}

export function AgentSetup({ className }: AgentSetupProps) {
  const [copied, setCopied] = useState(false)
  const { connect, status } = useAgentConnection()

  const command = 'npx localhost-gallery-agent'

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea')
      textarea.value = command
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <section className={cn('min-h-[60vh] flex items-center', className)}>
      <div className="max-w-2xl">
        {/* Icon */}
        <div className="mb-8">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(201, 169, 98, 0.1) 0%, rgba(201, 169, 98, 0.05) 100%)',
              border: '1px solid rgba(201, 169, 98, 0.2)',
            }}
          >
            <Terminal className="w-8 h-8" style={{ color: '#c9a962' }} />
          </div>
        </div>

        {/* Title */}
        <h2
          className="text-4xl md:text-5xl font-light leading-tight mb-4"
          style={{
            fontFamily: 'var(--font-serif), Georgia, serif',
            color: '#f5ebe0',
          }}
        >
          Connect your machine
        </h2>

        {/* Description */}
        <p className="text-lg text-stone-400 leading-relaxed mb-8">
          Run the localhost agent on your machine to display your dev servers here.
          The agent scans for running servers and streams the data to this dashboard.
        </p>

        {/* Command box */}
        <div
          className="relative group rounded-xl p-4 mb-6"
          style={{
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <code
              className="text-lg font-mono"
              style={{ color: '#c9a962' }}
            >
              {command}
            </code>
            <button
              onClick={copyToClipboard}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium',
                'transition-all duration-200',
                'hover:bg-white/10'
              )}
              style={{
                color: copied ? '#22c55e' : '#a8a29e',
                border: '1px solid',
                borderColor: copied ? 'rgba(34, 197, 94, 0.3)' : 'rgba(255, 255, 255, 0.1)',
              }}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-4 mb-8">
          <Step number={1}>
            Open a terminal on your local machine
          </Step>
          <Step number={2}>
            Run the command above (requires Node.js 18+)
          </Step>
          <Step number={3}>
            This dashboard will automatically connect
          </Step>
        </div>

        {/* Retry button */}
        <button
          onClick={connect}
          disabled={status === 'connecting'}
          className={cn(
            'flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium',
            'transition-all duration-200',
            status === 'connecting' && 'opacity-50 cursor-not-allowed'
          )}
          style={{
            background: 'rgba(201, 169, 98, 0.1)',
            border: '1px solid rgba(201, 169, 98, 0.3)',
            color: '#c9a962',
          }}
        >
          <RefreshCw className={cn('w-4 h-4', status === 'connecting' && 'animate-spin')} />
          {status === 'connecting' ? 'Connecting...' : 'Try connecting'}
        </button>

        {/* Security note */}
        <p className="text-xs text-stone-500 mt-8">
          The agent runs locally and only accepts connections from localhost.
          Your data never leaves your machine.
        </p>
      </div>
    </section>
  )
}

function Step({ number, children }: { number: number; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4">
      <span
        className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono"
        style={{
          background: 'rgba(201, 169, 98, 0.1)',
          color: '#c9a962',
          border: '1px solid rgba(201, 169, 98, 0.2)',
        }}
      >
        {number}
      </span>
      <span className="text-stone-400 pt-0.5">{children}</span>
    </div>
  )
}
