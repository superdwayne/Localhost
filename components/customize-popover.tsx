"use client"

import { useState, useRef, useEffect } from "react"
import { X, Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface CustomizePopoverProps {
  isOpen: boolean
  onClose: () => void
  port: number
  currentName?: string
  currentColor?: string
  onSave: (settings: { name?: string; color?: string }) => void
}

// 8 preset colors matching the design system
const PRESET_COLORS = [
  { value: "#8b5cf6", label: "Purple" },
  { value: "#06b6d4", label: "Cyan" },
  { value: "#f59e0b", label: "Amber" },
  { value: "#22c55e", label: "Green" },
  { value: "#ec4899", label: "Pink" },
  { value: "#3b82f6", label: "Blue" },
  { value: "#f97316", label: "Orange" },
  { value: "#14b8a6", label: "Teal" },
]

export function CustomizePopover({
  isOpen,
  onClose,
  port,
  currentName,
  currentColor,
  onSave,
}: CustomizePopoverProps) {
  const [name, setName] = useState(currentName || "")
  const [color, setColor] = useState(currentColor || PRESET_COLORS[0].value)
  const popoverRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Reset state when opening
  useEffect(() => {
    if (isOpen) {
      setName(currentName || "")
      setColor(currentColor || PRESET_COLORS[0].value)
      // Focus input after a short delay for animation
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen, currentName, currentColor])

  // Handle click outside to close
  useEffect(() => {
    if (!isOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isOpen, onClose])

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  const handleSave = () => {
    onSave({
      name: name.trim() || undefined,
      color: color,
    })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      ref={popoverRef}
      className={cn(
        "absolute right-0 top-full z-50 mt-2 w-64",
        "rounded-lg border border-border bg-card p-4 shadow-lg",
        "animate-in fade-in slide-in-from-top-2 duration-200"
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-foreground">
          Customize :{port}
        </h4>
        <button
          onClick={onClose}
          className={cn(
            "rounded p-1 text-muted-foreground",
            "transition-all hover:bg-card-hover hover:text-foreground active:scale-95"
          )}
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Name input */}
      <div className="mb-4">
        <label
          htmlFor={`name-${port}`}
          className="mb-1.5 block text-xs font-medium text-muted-foreground"
        >
          Project Name
        </label>
        <input
          ref={inputRef}
          id={`name-${port}`}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter name..."
          className={cn(
            "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground",
            "placeholder:text-muted-foreground",
            "transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
          )}
        />
      </div>

      {/* Color picker */}
      <div className="mb-4">
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Accent Color
        </label>
        <div className="grid grid-cols-4 gap-2">
          {PRESET_COLORS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => setColor(preset.value)}
              className={cn(
                "relative h-8 w-8 rounded-md transition-all",
                "hover:scale-110 active:scale-95",
                color === preset.value && "ring-2 ring-foreground ring-offset-2 ring-offset-card"
              )}
              style={{ backgroundColor: preset.value }}
              aria-label={preset.label}
              title={preset.label}
            >
              {color === preset.value && (
                <Check className="absolute inset-0 m-auto h-4 w-4 text-white" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Save button */}
      <button
        onClick={handleSave}
        className={cn(
          "w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-white",
          "transition-all hover:bg-primary/90 active:scale-95"
        )}
      >
        Save Changes
      </button>
    </div>
  )
}
