"use client"

import { useEffect } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { TriageMessage } from "@/lib/triage"

type ChartPanelProps = {
  message: TriageMessage | null
  onClose: () => void
}

export function ChartPanel({ message, onClose }: ChartPanelProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    if (message) document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [message, onClose])

  if (!message) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8">
      <button
        type="button"
        aria-label="Close chart"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/25 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="chart-title"
        className="relative flex h-full max-h-[920px] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <div>
            <h2 id="chart-title" className="text-sm font-semibold text-foreground">
              Patient chart
            </h2>
            <p className="text-xs text-muted-foreground">
              {message.patient.name} · {message.patient.age}
              {message.patient.sex} · {message.patient.mrn}
            </p>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close chart">
            <X aria-hidden="true" />
          </Button>
        </div>

        <div className="relative flex-1 overflow-hidden bg-muted/30 p-5 sm:p-8">
          {/* Wireframe blocks */}
          <div className="grid h-full grid-cols-12 gap-4 opacity-60">
            <div className="col-span-3 flex flex-col gap-3">
              <WireBlock className="h-24" />
              <WireBlock className="flex-1" />
              <WireBlock className="h-32" />
            </div>
            <div className="col-span-6 flex flex-col gap-3">
              <WireBlock className="h-14" />
              <div className="grid flex-1 grid-cols-2 gap-3">
                <WireBlock />
                <WireBlock />
              </div>
              <WireBlock className="h-40" />
            </div>
            <div className="col-span-3 flex flex-col gap-3">
              <WireBlock className="h-20" />
              <WireBlock className="h-28" />
              <WireBlock className="flex-1" />
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p className="max-w-md px-6 text-center text-3xl font-semibold tracking-tight text-foreground/80 sm:text-4xl">
              Chart will open here
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function WireBlock({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-lg border border-dashed border-border/80 bg-muted/50 ${className ?? ""}`}
    />
  )
}
