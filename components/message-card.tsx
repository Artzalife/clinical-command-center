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
        "grid grid-cols-1 overflow-hidden rounded-lg border border-border bg-card md:grid-cols-[1fr_1.4fr]",
        approved && "opacity-70",
      )}
    >
      {/* Left: message content */}
      <div className="flex flex-col gap-4 p-5">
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

        <div>
          <p className="text-sm font-medium text-foreground">{message.subject}</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">{message.preview}</p>
        </div>
      </div>

      {/* Right: reasoning + tags + reply + CTA */}
      <div className="flex flex-col gap-4 border-t border-border p-5 md:border-l md:border-t-0">
        {/* Reasoning and tags combined */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Why this matters</p>
          <p className="text-sm leading-relaxed text-foreground/80 mb-3">
            {message.recommendation}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {message.reasoning.map((tag) => (
              <span
                key={tag}
                className="inline-flex rounded-md border border-border px-2 py-1 text-[0.7rem] font-medium text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Reply and actions */}
        <div className="mt-auto flex flex-col gap-3 border-t border-border pt-4">
          <div>
            <label
              htmlFor={`reply-${message.id}`}
              className="mb-2 block text-xs font-medium text-muted-foreground"
            >
              Your reply
            </label>
            <textarea
              id={`reply-${message.id}`}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={2}
              placeholder="Type your reply to the patient…"
              className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              className="flex-1"
              onClick={() => {
                if (action.kind === "approve") {
                  onApprove(message.id)
                }
              }}
              disabled={approved}
            >
              <Send className="size-4" aria-hidden="true" />
              {action.label}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onRecategorize(message)}
              title="Recategorize"
            >
              <ArrowLeftRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
