"use client"

import { useState } from "react"
import {
  ArrowLeftRight,
  FileText,
  Send,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCategory, getPrimaryAction, type TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"

type MessageCardProps = {
  message: TriageMessage
  approved: boolean
  onApprove: (id: string) => void
  onRecategorize: (message: TriageMessage) => void
  onReviewChart: (message: TriageMessage) => void
}

export function MessageCard({
  message,
  approved,
  onApprove,
  onRecategorize,
  onReviewChart,
}: MessageCardProps) {
  const category = getCategory(message.category)
  const tone = TONE_STYLES[category.tone]
  const action = getPrimaryAction(message.category)
  const [reply, setReply] = useState(message.suggestedReply ?? "")

  return (
    <article
      className={cn(
        "grid grid-cols-1 overflow-hidden rounded-lg border-2 border-foreground/15 bg-card md:grid-cols-[1fr_280px]",
        approved && "opacity-70",
      )}
    >
      {/* Left: message content (expandable) */}
      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground flex-shrink-0">
              {message.patient.initials}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{message.patient.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {message.patient.age}
                {message.patient.sex} · {message.channel} · {message.receivedAt}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onReviewChart(message)}
            className="flex-shrink-0"
            title="Review chart"
          >
            <FileText className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">View chart</span>
          </Button>
        </div>

        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">{message.subject}</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">{message.preview}</p>
        </div>
      </div>

      {/* Right: reasoning + reply + CTA (fixed width) */}
      <div className="flex flex-col gap-4 border-t border-border p-6 md:border-l md:border-t-0">
        {/* Reasoning and tags combined */}
        <div className="flex-1 overflow-y-auto">
          <p className="text-xs font-medium text-muted-foreground mb-2">Summary</p>
          <p className="text-xs leading-relaxed text-foreground/80 mb-2.5">
            {message.recommendation}
          </p>
          <div className="flex flex-wrap gap-1">
            {message.reasoning.map((tag) => (
              <span
                key={tag}
                className="inline-flex rounded-md border border-border px-1.5 py-0.5 text-[0.65rem] font-medium text-muted-foreground whitespace-nowrap"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Reply textarea */}
        <div className="border-t border-border pt-4">
          <label
            htmlFor={`reply-${message.id}`}
            className="mb-2 block text-xs font-medium text-muted-foreground"
          >
            Reply
          </label>
          <textarea
            id={`reply-${message.id}`}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={2}
            placeholder="Type reply…"
            className="w-full resize-none rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>

        {/* Actions: right-aligned */}
        <div className="flex gap-1.5 justify-end">
          <Button
            size="xs"
            variant="outline"
            onClick={() => onRecategorize(message)}
            title="Recategorize"
          >
            <ArrowLeftRight className="size-3" aria-hidden="true" />
          </Button>
          <Button
            size="xs"
            onClick={() => {
              if (action.kind === "approve") {
                onApprove(message.id)
              }
            }}
            disabled={approved}
          >
            <Send className="size-3" aria-hidden="true" />
            {action.label}
          </Button>
        </div>
      </div>
    </article>
  )
}
