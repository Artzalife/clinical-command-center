"use client"

import { useState } from "react"
import {
  ChevronDown,
  Lightbulb,
  ArrowLeftRight,
  FileText,
  Send,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCategory, getPrimaryAction, type TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"
import { ConfidenceMeter } from "@/components/confidence-meter"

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
  const [reasonOpen, setReasonOpen] = useState(false)
  const [reply, setReply] = useState(message.suggestedReply ?? "")

  return (
    <article
      className={cn(
        "grid grid-cols-1 overflow-hidden rounded-lg border border-border bg-card md:grid-cols-[1fr_1.4fr]",
        approved && "opacity-70",
      )}
    >
      {/* Left: message content */}
      <div className="flex flex-col gap-5 p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
            {message.patient.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">{message.patient.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {message.patient.age}
              {message.patient.sex} · {message.patient.mrn} · {message.channel}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">{message.receivedAt}</p>
        </div>

        <div>
          <p className="text-sm font-medium text-foreground">{message.subject}</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">{message.preview}</p>
        </div>
      </div>

      {/* Right: metadata + reasoning + reply + CTA */}
      <div className="flex flex-col gap-5 border-t border-border p-5 md:border-l md:border-t-0">
        {/* Confidence and reasoning tags */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Confidence</p>
            <div className="mt-1.5">
              <ConfidenceMeter value={message.confidence} tone={category.tone} />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 justify-end">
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

        {/* Expandable reasoning */}
        <div className="border-t border-border">
          <button
            type="button"
            onClick={() => setReasonOpen((v) => !v)}
            aria-expanded={reasonOpen}
            className="flex w-full items-center gap-1.5 py-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Lightbulb className={cn("size-3.5 flex-shrink-0", tone.icon)} aria-hidden="true" />
            Reason
            <ChevronDown
              className={cn("size-3.5 flex-shrink-0 transition-transform", reasonOpen && "rotate-180")}
              aria-hidden="true"
            />
          </button>
          {reasonOpen && (
            <p className="pb-3 text-sm leading-relaxed text-foreground/80">
              {message.recommendation}
            </p>
          )}
        </div>

        {/* Reply and actions */}
        <div className="mt-auto flex flex-col gap-3 border-t border-border pt-5">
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
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onReviewChart(message)}
              title="Review chart"
            >
              <FileText className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
