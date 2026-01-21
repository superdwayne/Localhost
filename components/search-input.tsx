"use client"

import { Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  className?: string
}

export function SearchInput({ value, onChange, className }: SearchInputProps) {
  return (
    <div className={cn("relative group", className)}>
      {/* Glow effect when focused */}
      <div className="absolute inset-0 -z-10 rounded-2xl bg-glow-violet/10 blur-xl opacity-0 transition-opacity duration-300 group-focus-within:opacity-100" />

      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-light-dim pointer-events-none" />

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search ports or names..."
        className={cn(
          "w-full rounded-2xl py-3.5 pl-11 pr-10",
          "glass-card",
          "text-sm text-light placeholder:text-light-dim",
          "outline-none",
          "transition-all duration-300",
          "focus:bg-white/[0.06] focus:border-glow-violet/30"
        )}
      />

      {/* Clear button */}
      {value && (
        <button
          onClick={() => onChange("")}
          className={cn(
            "absolute right-3 top-1/2 -translate-y-1/2",
            "rounded-lg p-1.5",
            "text-light-dim transition-all duration-200",
            "hover:bg-white/10 hover:text-light"
          )}
          aria-label="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
