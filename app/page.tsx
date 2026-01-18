import { cn } from "@/lib/utils"
import { EmptyState } from "@/components/empty-state"

export default function Home() {
  // Placeholder: will be replaced with actual data fetching in US-007
  const services: unknown[] = []
  const hasServices = services.length > 0

  return (
    <div className="min-h-screen bg-background">
      {/* Gradient background overlay */}
      <div
        className={cn(
          "fixed inset-0 -z-10",
          "bg-gradient-to-br from-primary/5 via-background to-secondary/5"
        )}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="font-mono text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Localhost
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage your local development servers
          </p>
        </header>

        {/* Main content */}
        <main>
          {hasServices ? (
            <div
              className={cn(
                "grid gap-4",
                "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              )}
            >
              {/* Service cards will be rendered here in US-006/US-007 */}
            </div>
          ) : (
            <EmptyState />
          )}
        </main>
      </div>
    </div>
  )
}
