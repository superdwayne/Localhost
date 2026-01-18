"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

interface ConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  isLoading?: boolean
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isLoading = false,
}: ConfirmModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isLoading) {
        onClose()
      }
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [isOpen, isLoading, onClose])

  // Focus trap and focus management
  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus()
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      aria-modal="true"
      role="dialog"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={isLoading ? undefined : onClose}
      />

      {/* Modal */}
      <div
        ref={modalRef}
        tabIndex={-1}
        className={cn(
          "relative z-10 w-full max-w-md rounded-lg border border-border bg-card p-6",
          "shadow-xl shadow-black/50",
          "animate-in fade-in zoom-in-95 duration-200"
        )}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          disabled={isLoading}
          className={cn(
            "absolute right-4 top-4 rounded-md p-1",
            "text-muted-foreground hover:text-foreground",
            "transition-colors",
            "disabled:opacity-50"
          )}
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Title */}
        <h2 className="mb-2 text-lg font-semibold text-foreground">{title}</h2>

        {/* Message */}
        <p className="mb-6 text-muted-foreground">{message}</p>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className={cn(
              "rounded-md border border-border bg-transparent px-4 py-2 text-sm font-medium text-foreground",
              "transition-colors hover:bg-card-hover",
              "active:scale-95",
              "disabled:opacity-50"
            )}
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(
              "rounded-md bg-destructive px-4 py-2 text-sm font-medium text-white",
              "transition-colors hover:bg-destructive/90",
              "active:scale-95",
              "disabled:opacity-50"
            )}
          >
            {isLoading ? "Killing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
