"use client"

import { cn } from "@/lib/utils"
import { AlertTriangle, RefreshCw } from "lucide-react"

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({ message, onRetry, className }: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-32 text-center",
        className
      )}
    >
      {/* Icon with animated glow */}
      <div className="relative mb-10">
        <div className="absolute inset-0 bg-danger/30 rounded-full blur-3xl animate-pulse" />
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl glass-card">
          <AlertTriangle className="h-10 w-10 text-danger" />
        </div>
      </div>

      {/* Text */}
      <div className="space-y-4 max-w-sm">
        <p className="text-[11px] uppercase tracking-[0.3em] text-danger/80 font-medium">
          Connection Error
        </p>

        <h2 className="text-3xl sm:text-4xl font-bold text-light">
          Unable to scan ports
        </h2>

        <p className="text-light-muted leading-relaxed">
          {message || "Something went wrong while scanning for running services."}
        </p>
      </div>

      {/* Retry button */}
      {onRetry && (
        <button
          onClick={onRetry}
          className={cn(
            "mt-10 flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-medium",
            "bg-danger/10 text-danger border border-danger/20",
            "transition-all duration-300",
            "hover:bg-danger/20 hover:scale-[1.02] active:scale-[0.98]"
          )}
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      )}
    </div>
  )
}
