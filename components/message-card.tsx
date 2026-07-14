"use client"

import { useState } from "react"
import {
  ChevronDown,
  Lightbulb,
  ArrowLeftRight,
  FileText,
  Send,
  CircleAlert,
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
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
            {message.patient.initials}
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">{message.patient.name}</p>
            <p className="text-xs text-muted-foreground">
              {message.patient.age}
              {message.patient.sex} · {message.patient.mrn} · {message.channel} · {message.receivedAt}
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-muted/50 p-3.5">
          <p className="text-sm font-medium text-foreground">{message.subject}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{message.preview}</p>
        </div>
      </div>

      {/* Right: metadata + reply + CTA */}
      <div className="flex flex-col gap-4 border-t border-border bg-muted/30 p-5 md:border-l md:border-t-0">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Confidence</span>
          <ConfidenceMeter value={message.confidence} tone={category.tone} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {message.reasoning.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-md bg-card px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setReasonOpen((v) => !v)}
            aria-expanded={reasonOpen}
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Lightbulb className={cn("size-3.5", tone.icon)} aria-hidden="true" />
            Reason
            <ChevronDown
              className={cn("size-3.5 transition-transform", reasonOpen && "rotate-180")}
              aria-hidden="true"
            />
          </button>
          {reasonOpen && (
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">
              {message.recommendation}
            </p>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-3 pt-4">
          <div>
            <label
              htmlFor={`reply-${message.id}`}
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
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
              <Send aria-hidden="true" />
              {action.label}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onRecategorize(message)}
            >
              <ArrowLeftRight aria-hidden="true" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onReviewChart(message)}
            >
              <FileText aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
