import { cn } from "@/lib/utils"

interface SkeletonCardProps {
  className?: string
}

export function SkeletonCard({ className }: SkeletonCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl",
        "glass-card",
        "p-6",
        "animate-rise",
        className
      )}
    >
      {/* Shimmer overlay */}
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/[0.03] to-transparent" />

      {/* Status area */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-white/10 animate-pulse" />
          <div className="h-3 w-16 rounded bg-white/5" />
        </div>
        <div className="h-4 w-4 rounded bg-white/5" />
      </div>

      {/* Port number */}
      <div className="mb-6 h-20 w-32 rounded-xl bg-white/5" />

      {/* Process name */}
      <div className="mb-8">
        <div className="mb-3 h-6 w-40 rounded-lg bg-white/10" />
        <div className="h-3 w-24 rounded bg-white/5" />
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <div className="flex-1 h-14 rounded-2xl bg-white/5" />
        <div className="h-14 w-14 rounded-2xl bg-white/5" />
      </div>

      {/* Details toggle */}
      <div className="mt-6 pt-4 border-t border-glass-border flex justify-center">
        <div className="h-4 w-24 rounded bg-white/5" />
      </div>
    </div>
  )
}
