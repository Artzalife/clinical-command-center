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

  // Color for severity header strip
  const severityHeaderBg = message.severity === "critical" ? "bg-red-50 border-red-200" : message.severity === "urgent" ? "bg-yellow-50 border-yellow-200" : "bg-gray-50 border-gray-200"
  const severityHeaderText = message.severity === "critical" ? "text-red-700" : message.severity === "urgent" ? "text-yellow-700" : "text-gray-700"
  const severityLabel = message.severity === "critical" ? "Critical" : message.severity === "urgent" ? "Urgent" : "Routine"

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border-2 border-foreground/15 bg-card",
        approved && "opacity-70",
      )}
    >
      {/* Severity header strip */}
      <div className={cn("flex items-center justify-between px-6 py-3 border-b", severityHeaderBg)}>
        <p className={cn("text-sm font-semibold", severityHeaderText)}>{severityLabel}</p>
        <p className={cn("text-sm font-semibold", severityHeaderText)}>{ageMins}m old</p>
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr]">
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

        {/* Prominent lab value display for lab results */}
        {message.labName && message.labValue && (
          <div className="rounded-lg bg-muted/50 p-4 border border-border">
            <p className="text-xs font-medium text-muted-foreground mb-2">{message.labName}</p>
            <div className="flex items-baseline gap-3">
              <p className={cn("text-2xl font-bold", message.severity === "critical" ? "text-red-600" : "text-foreground")}>
                {message.labValue}
              </p>
              {message.labPrior && (
                <p className="text-sm text-muted-foreground">prev {message.labPrior}</p>
              )}
            </div>
          </div>
        )}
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

        {/* Recommended action - concise and prominent */}
        {message.recommendedAction && (
          <div className="rounded-lg bg-muted/50 p-3 border border-border">
            <p className="text-sm font-semibold text-foreground">{message.recommendedAction}</p>
          </div>
        )}

        {/* Reasoning tags */}
        <div className="flex-1">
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
      </div>
    </article>
  )
}
