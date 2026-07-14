"use client"

import { useState } from "react"
import {
  ArrowLeftRight,
  FileText,
  Send,
  Phone,
  Flag,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCategory, getPrimaryAction, getMessageAgeMins, type TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"

type MessageCardProps = {
  message: TriageMessage
  approved: boolean
  onApprove: (id: string) => void
  onRecategorize: (message: TriageMessage) => void
  onReviewChart: (message: TriageMessage) => void
  onPageOnCall?: () => void
  onFlagForCallback?: () => void
}

export function MessageCard({
  message,
  approved,
  onApprove,
  onRecategorize,
  onReviewChart,
  onPageOnCall,
  onFlagForCallback,
}: MessageCardProps) {
  const category = getCategory(message.category)
  const tone = TONE_STYLES[category.tone]
  const action = getPrimaryAction(message.category)
  const [reply, setReply] = useState(message.suggestedReply ?? "")
  
  const ageMins = getMessageAgeMins(message)
  // Card timestamp escalates: red if critical and over 15 min, orange if urgent/critical and over 5 min
  const timestampColor = 
    message.severity === "critical" && ageMins >= 15 ? "text-red-600" :
    (message.severity === "critical" || message.severity === "urgent") && ageMins >= 5 ? "text-attention/80" :
    "text-muted-foreground"

  return (
    <article
      className={cn(
        "grid grid-cols-1 overflow-hidden rounded-lg border-2 border-foreground/15 bg-card md:grid-cols-[1fr_1.4fr]",
        approved && "opacity-70",
      )}
    >
      {/* Left: message content */}
      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground flex-shrink-0">
            {message.patient.initials}
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-foreground">{message.patient.name}</p>
              {message.severity === "critical" && (
                <AlertCircle className="size-4 text-attention flex-shrink-0" aria-label="Critical" />
              )}
            </div>
            <p className={cn("truncate text-xs", timestampColor)}>
              {message.patient.age}
              {message.patient.sex} · {message.channel} · {message.receivedAt}
            </p>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-foreground">{message.subject}</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">{message.preview}</p>
        </div>
      </div>

      {/* Right: chart button top, reasoning/tags middle, CTA bottom */}
      <div className="flex flex-col gap-5 border-t border-border p-6 md:border-l md:border-t-0">
        {/* Chart button - prominent top */}
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={() => onReviewChart(message)}
            title="Review patient chart"
            className="gap-1.5"
          >
            <FileText className="size-4" aria-hidden="true" />
            <span>View chart</span>
          </Button>
        </div>

        {/* Reasoning and tags */}
        <div className="flex-1">
          <p className="text-xs font-medium text-muted-foreground mb-2">Summary</p>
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

        {/* Actions - different layouts based on category */}
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          {/* Escalation actions for critical/urgent items in needs-attention */}
          {(message.severity === "critical" || message.severity === "urgent") && message.category === "needs-attention" ? (
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="sm"
                onClick={onPageOnCall}
                title="Page on-call physician"
              >
                <Phone className="size-4" aria-hidden="true" />
                Page on-call
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onFlagForCallback}
                title="Flag for immediate callback"
              >
                <Flag className="size-4" aria-hidden="true" />
                Flag callback
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onRecategorize(message)}
                title="Move to different category"
                className="col-span-2"
              >
                <ArrowLeftRight className="size-4" aria-hidden="true" />
                Recategorize
              </Button>
            </div>
          ) : (
            /* Standard actions for other categories */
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
                title="Move to different category"
              >
                <ArrowLeftRight className="size-4" aria-hidden="true" />
                Recategorize
              </Button>
            </div>
          )}

          {/* Reply composer only for non-needs-attention categories */}
          {message.category !== "needs-attention" && (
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
          )}
        </div>
      </div>
    </article>
  )
}
