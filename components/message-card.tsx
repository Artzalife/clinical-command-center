"use client"

import { useState } from "react"
import {
  Check,
  Pencil,
  ArrowLeftRight,
  FileText,
  Sparkles,
  CircleAlert,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCategory, type TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"
import { ConfidenceMeter } from "@/components/confidence-meter"

type MessageCardProps = {
  message: TriageMessage
  approved: boolean
  onApprove: (id: string) => void
  onEdit: (id: string, text: string) => void
  onRecategorize: (message: TriageMessage) => void
  onReviewChart: (message: TriageMessage) => void
}

export function MessageCard({
  message,
  approved,
  onApprove,
  onEdit,
  onRecategorize,
  onReviewChart,
}: MessageCardProps) {
  const category = getCategory(message.category)
  const tone = TONE_STYLES[category.tone]
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(message.recommendation)

  function saveEdit() {
    onEdit(message.id, draft.trim() || message.recommendation)
    setEditing(false)
  }

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-sm",
        approved && "opacity-70",
      )}
    >
      <span className={cn("absolute inset-y-0 left-0 w-1", tone.accentBar)} aria-hidden="true" />

      <div className="flex flex-col gap-4 p-5 pl-6">
        {/* Top row: patient + meta */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-full text-sm font-semibold",
                tone.iconWrap,
              )}
            >
              {message.patient.initials}
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">{message.patient.name}</p>
              <p className="text-xs text-muted-foreground">
                {message.patient.age}
                {message.patient.sex} · {message.patient.mrn}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-muted-foreground">{message.channel}</p>
            <p className="text-xs text-muted-foreground/80">{message.receivedAt}</p>
          </div>
        </div>

        {/* Message */}
        <div>
          <p className="text-sm font-medium text-foreground">{message.subject}</p>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {message.preview}
          </p>
        </div>

        {/* AI recommendation block */}
        <div className={cn("rounded-xl border p-3.5", tone.softBorder, tone.softBg)}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {message.uncertain ? (
                <CircleAlert className={cn("size-3.5", tone.text)} aria-hidden="true" />
              ) : (
                <Sparkles className={cn("size-3.5", tone.text)} aria-hidden="true" />
              )}
              <span className={cn("text-xs font-semibold", tone.text)}>
                {message.uncertain ? "Uncertain — escalated" : "AI recommends"}
              </span>
            </div>
            <ConfidenceMeter value={message.confidence} tone={category.tone} />
          </div>

          {editing ? (
            <div className="mt-2.5">
              <label htmlFor={`edit-${message.id}`} className="sr-only">
                Edit recommendation
              </label>
              <textarea
                id={`edit-${message.id}`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={3}
                className="w-full resize-none rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              />
              <div className="mt-2 flex gap-2">
                <Button size="sm" onClick={saveEdit}>
                  <Check aria-hidden="true" />
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setDraft(message.recommendation)
                    setEditing(false)
                  }}
                >
                  <X aria-hidden="true" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
              {message.recommendation}
            </p>
          )}

          {/* Evidence tags */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {message.reasoning.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-md border border-border bg-card/80 px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {approved ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-approve-soft px-3 py-1.5 text-sm font-medium text-approve-foreground">
              <Check className="size-4" aria-hidden="true" />
              Approved
            </span>
          ) : (
            <>
              <Button size="sm" onClick={() => onApprove(message.id)}>
                <Check aria-hidden="true" />
                Approve
              </Button>
              <Button size="sm" variant="outline" onClick={() => setEditing((v) => !v)}>
                <Pencil aria-hidden="true" />
                Edit
              </Button>
              <Button size="sm" variant="outline" onClick={() => onRecategorize(message)}>
                <ArrowLeftRight aria-hidden="true" />
                Recategorize
              </Button>
            </>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto"
            onClick={() => onReviewChart(message)}
          >
            <FileText aria-hidden="true" />
            Review chart
          </Button>
        </div>
      </div>
    </article>
  )
}
