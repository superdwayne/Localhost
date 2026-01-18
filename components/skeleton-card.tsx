import { cn } from "@/lib/utils"

interface SkeletonCardProps {
  className?: string
}

export function SkeletonCard({ className }: SkeletonCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-card p-6",
        className
      )}
    >
      {/* Animated shimmer overlay */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-muted/10 to-transparent" />

      {/* Skeleton left border */}
      <div className="absolute left-0 top-0 h-full w-1 bg-muted" />

      {/* Skeleton status dot */}
      <div className="absolute right-4 top-4">
        <div className="h-2.5 w-2.5 rounded-full bg-muted" />
      </div>

      {/* Skeleton port number */}
      <div className="mb-2 h-10 w-24 rounded bg-muted" />

      {/* Skeleton process name */}
      <div className="mb-1 h-6 w-32 rounded bg-muted" />

      {/* Skeleton PID */}
      <div className="h-4 w-20 rounded bg-muted" />
    </div>
  )
}
