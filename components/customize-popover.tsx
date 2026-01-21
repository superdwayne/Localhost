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

// Bioluminescent color palette
const PRESET_COLORS = [
  { value: "#22d3ee", label: "Cyan" },
  { value: "#a78bfa", label: "Violet" },
  { value: "#fb7185", label: "Rose" },
  { value: "#fbbf24", label: "Amber" },
  { value: "#34d399", label: "Emerald" },
  { value: "#60a5fa", label: "Blue" },
  { value: "#f472b6", label: "Pink" },
  { value: "#818cf8", label: "Indigo" },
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

  useEffect(() => {
    if (isOpen) {
      setName(currentName || "")
      setColor(currentColor || PRESET_COLORS[0].value)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen, currentName, currentColor])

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
        "absolute right-0 top-full z-50 mt-2 w-80",
        "rounded-2xl overflow-hidden",
        "glass-card bg-space/95",
        "shadow-2xl shadow-black/50",
        "animate-scale-in"
      )}
    >
      {/* Accent line */}
      <div
        className="h-[2px] w-full"
        style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
      />

      <div className="p-5">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-light-dim mb-1">Customize</p>
            <p
              className="text-3xl font-bold"
              style={{ color, textShadow: `0 0 40px ${color}60` }}
            >
              {port}
            </p>
          </div>
          <button
            onClick={onClose}
            className={cn(
              "rounded-xl p-2 text-light-dim",
              "transition-all duration-200",
              "hover:bg-white/10 hover:text-light",
              "active:scale-90"
            )}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Name input */}
        <div className="mb-6">
          <label
            htmlFor={`name-${port}`}
            className="mb-2 block text-[9px] uppercase tracking-[0.2em] text-light-dim"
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
              "w-full rounded-xl px-4 py-3 text-sm",
              "bg-white/[0.03] border border-white/[0.08]",
              "text-light placeholder:text-light-dim",
              "transition-all duration-200",
              "focus:outline-none focus:border-glow-violet/40 focus:bg-white/[0.05]"
            )}
          />
        </div>

        {/* Color picker */}
        <div className="mb-6">
          <label className="mb-3 block text-[9px] uppercase tracking-[0.2em] text-light-dim">
            Accent Color
          </label>
          <div className="grid grid-cols-4 gap-3">
            {PRESET_COLORS.map((preset) => (
              <button
                key={preset.value}
                onClick={() => setColor(preset.value)}
                className={cn(
                  "relative h-10 w-full rounded-xl transition-all duration-200",
                  "hover:scale-105 active:scale-95",
                  color === preset.value
                    ? "ring-2 ring-light ring-offset-2 ring-offset-space"
                    : ""
                )}
                style={{
                  backgroundColor: preset.value,
                  boxShadow: color === preset.value ? `0 0 20px ${preset.value}60` : "none",
                }}
                aria-label={preset.label}
                title={preset.label}
              >
                {color === preset.value && (
                  <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow-md" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          className={cn(
            "w-full rounded-xl py-3 text-sm font-medium",
            "transition-all duration-200",
            "active:scale-[0.98]"
          )}
          style={{
            backgroundColor: `${color}15`,
            color: color,
            border: `1px solid ${color}30`,
          }}
        >
          Save Changes
        </button>
      </div>
    </div>
  )
}
