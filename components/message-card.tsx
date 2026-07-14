"use client"

import { useState } from "react"
import {
  ArrowLeftRight,
  FileText,
  Send,
  Phone,
  Flag,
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
  // Escalation visual: thin stripe at 5 min, thicker at 15 min
  const escalationStripeWidth = ageMins >= 15 ? "w-1.5" : ageMins >= 5 ? "w-1" : "w-0.5"
  const escalationColor = ageMins >= 15 ? "bg-attention" : ageMins >= 5 ? "bg-attention/60" : "bg-border"

  return (
    <article
      className={cn(
        "grid grid-cols-1 overflow-hidden rounded-lg border-2 border-foreground/15 bg-card md:grid-cols-[1fr_1.4fr]",
        approved && "opacity-70",
      )}
      style={{
        borderLeftWidth: ageMins > 0 ? "6px" : "2px",
        borderLeftColor: ageMins >= 15 ? "rgb(240, 98, 41)" : ageMins >= 5 ? "rgba(240, 98, 41, 0.6)" : undefined,
      }}
    >
      {/* Left: message content */}
      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-center gap-3">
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

        <div>
          <p className="text-sm font-medium text-foreground">{message.subject}</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">{message.preview}</p>
        </div>
      </div>

      {/* Right: chart button top, reasoning/tags middle, reply/CTA bottom */}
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

        {/* Reply and actions - pushed down */}
        <div className="flex flex-col gap-3 border-t border-border pt-4">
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

          {/* Escalation actions for critical items */}
          {(message.severity === "critical" || message.severity === "urgent") && message.category === "needs-attention" && (
            <div className="flex gap-2 border-t border-border pt-3">
              <Button
                size="sm"
                variant="outline"
                onClick={onPageOnCall}
                className="flex-1"
                title="Page on-call physician"
              >
                <Phone className="size-4" aria-hidden="true" />
                Page on-call
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onFlagForCallback}
                className="flex-1"
                title="Flag for immediate callback"
              >
                <Flag className="size-4" aria-hidden="true" />
                Flag callback
              </Button>
            </div>
          )}

          {/* Primary and secondary actions */}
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
