"use client"

import { useEffect, useState } from "react"
import { Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ASSIGNABLE_CATEGORIES, getCategory, type CategoryId, type TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"

type RecategorizeDialogProps = {
  message: TriageMessage | null
  onClose: () => void
  onConfirm: (id: string, next: CategoryId, remember: boolean) => void
}

export function RecategorizeDialog({ message, onClose, onConfirm }: RecategorizeDialogProps) {
  const [selected, setSelected] = useState<CategoryId | null>(null)
  const [remember, setRemember] = useState(false)

  useEffect(() => {
    if (message) {
      setSelected(message.category)
      setRemember(false)
    }
  }, [message])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    if (message) document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [message, onClose])

  if (!message) return null

  const current = getCategory(message.category)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="recat-title"
        className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-lg"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="recat-title" className="text-base font-semibold text-foreground">
              Recategorize message
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {message.patient.name} · currently{" "}
              <span className="font-medium text-foreground">{current.label}</span>
            </p>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close">
            <X aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {ASSIGNABLE_CATEGORIES.map((cat) => {
            const tone = TONE_STYLES[cat.tone]
            const isSel = selected === cat.id
            const Icon = cat.icon
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelected(cat.id)}
                aria-pressed={isSel}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  isSel ? cn(tone.softBorder, tone.softBg) : "border-border hover:bg-muted",
                )}
              >
                <span
                  className={cn("flex size-8 items-center justify-center rounded-lg", tone.iconWrap)}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-foreground">{cat.label}</span>
                  <span className="block text-xs text-muted-foreground">{cat.description}</span>
                </span>
                {isSel && <Check className={cn("size-4", tone.text)} aria-hidden="true" />}
              </button>
            )
          })}
        </div>

        <label className="mt-4 flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-muted/50 p-3">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="size-4 shrink-0 rounded border-border accent-primary"
          />
          <span className="text-sm text-foreground">
            Remember my preference
            <span className="block text-xs text-muted-foreground">
              Teach the AI to categorize similar messages this way.
            </span>
          </span>
        </label>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => selected && onConfirm(message.id, selected, remember)}
            disabled={!selected || selected === message.category}
          >
            <Check aria-hidden="true" />
            Confirm change
          </Button>
        </div>
      </div>
    </div>
  )
}
