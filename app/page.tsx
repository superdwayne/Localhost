import { cn } from "@/lib/utils"
import { DashboardContent } from "@/components/dashboard-content"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Animated gradient background overlay */}
      <div
        className={cn(
          "fixed inset-0 -z-10",
          "bg-gradient-to-br from-primary/5 via-background to-secondary/5",
          "animate-gradient will-change-[background-position]"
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
          <DashboardContent />
        </main>
      </div>
    </div>
  )
}
