import { cn } from "@/lib/utils"

interface EmptyStateProps {
  className?: string
}

export function EmptyState({ className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-4 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-card border border-border">
        <span className="font-mono text-2xl text-muted">:/</span>
      </div>
      <h3 className="mb-2 text-lg font-semibold text-foreground">
        No services running
      </h3>
      <p className="max-w-sm text-sm text-muted-foreground">
        Start a local development server and it will appear here automatically.
        Common ports like 3000, 5000, and 8080 are monitored.
      </p>
    </div>
  )
}
