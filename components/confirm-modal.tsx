"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { AlertTriangle } from "lucide-react"

interface ConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  processName?: string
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
  processName,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isLoading = false,
}: ConfirmModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isLoading) {
        onClose()
      }
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [isOpen, isLoading, onClose])

  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus()
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      aria-modal="true"
      role="dialog"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-void/90 backdrop-blur-sm"
        onClick={isLoading ? undefined : onClose}
      />

      {/* Modal */}
      <div
        ref={modalRef}
        tabIndex={-1}
        className={cn(
          "relative z-10 w-full max-w-md overflow-hidden rounded-3xl",
          "glass-card bg-space/95",
          "shadow-2xl shadow-black/50",
          "animate-scale-in"
        )}
      >
        {/* Danger accent */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-danger to-transparent opacity-60" />

        <div className="p-6">
          {/* Icon & Title */}
          <div className="mb-6 flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-danger/10">
              <AlertTriangle className="h-6 w-6 text-danger" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-light">{title}</h2>
              {processName && (
                <p className="mt-1 font-mono text-sm text-light-muted">
                  {processName}
                </p>
              )}
            </div>
          </div>

          {/* Message */}
          <p className="mb-2 text-sm text-light-muted leading-relaxed">
            {message}
          </p>
          <p className="mb-8 text-xs text-light-dim">
            Any unsaved work may be lost.
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className={cn(
                "flex-1 rounded-2xl py-3.5 text-sm font-medium",
                "border border-glass-border bg-transparent text-light",
                "transition-all duration-200 hover:bg-white/[0.05]",
                "active:scale-[0.98]",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={cn(
                "flex-1 rounded-2xl py-3.5 text-sm font-medium",
                "bg-danger/10 text-danger border border-danger/20",
                "transition-all duration-200 hover:bg-danger/20",
                "active:scale-[0.98]",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-danger/30 border-t-danger" />
                  Terminating...
                </span>
              ) : (
                confirmLabel
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
