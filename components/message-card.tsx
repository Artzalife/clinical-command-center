"use client"

import { useState } from "react"
import {
  ArrowLeftRight,
  FileText,
  Send,
  Phone,
  Flag,
  AlertCircle,
  ChevronDown,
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
  const [showReplyDisclosure, setShowReplyDisclosure] = useState(false)

  const ageMins = getMessageAgeMins(message)
  const severityHeaderBg = message.severity === "critical" ? "bg-red-50 border-b-red-200" : message.severity === "urgent" ? "bg-yellow-50 border-b-yellow-200" : "bg-gray-50 border-b-gray-200"
  const severityHeaderText = message.severity === "critical" ? "text-red-700" : message.severity === "urgent" ? "text-yellow-700" : "text-gray-700"
  const severityLabel = message.severity === "critical" ? "Critical" : message.severity === "urgent" ? "Urgent" : "Routine"

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border-2 border-foreground/15 bg-card",
        approved && "opacity-70",
      )}
    >
      {/* Severity header strip - square top corners */}
      <div className={cn("flex items-center justify-between px-6 py-3 border-b", severityHeaderBg)}>
        <p className={cn("text-sm font-semibold", severityHeaderText)}>{severityLabel}</p>
        <p className={cn("text-sm font-semibold", severityHeaderText)}>{ageMins}m old</p>
      </div>

      {/* Main content */}
      <div className="flex flex-col p-6 gap-5">
        {/* Patient header with name, context, and chart button */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground flex-shrink-0">
              {message.patient.initials}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-base font-bold text-foreground">{message.patient.name}</p>
                {message.severity === "critical" && (
                  <AlertCircle className="size-4 text-red-600 flex-shrink-0" aria-label="Critical" />
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {message.patient.age}
                {message.patient.sex} · {message.channel} · {message.receivedAt}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => onReviewChart(message)}
            title="Review patient chart"
            className="flex-shrink-0"
          >
            <FileText className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">View chart</span>
          </Button>
        </div>

        {/* Primary stat display - clinical result that explains why they need attention */}
        {message.stat && (
          <div className="rounded-lg bg-card border border-border p-5">
            <div className="flex items-start justify-between gap-6">
              <div className="flex-1">
                <p className="text-xs font-medium text-muted-foreground mb-2">{message.stat.label}</p>
                <p className={cn("text-5xl font-bold leading-tight", message.stat.isAbnormal ? "text-red-600" : "text-foreground")}>
                  {message.stat.value}
                </p>
              </div>
              {message.stat.priorValue && (
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-medium text-muted-foreground mb-1">{message.stat.priorLabel || "Prior"}</p>
                  <p className="text-sm font-semibold text-muted-foreground">{message.stat.priorValue}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Single-sentence summary */}
        {message.summary && (
          <p className="text-sm leading-relaxed text-foreground">{message.summary}</p>
        )}

        {/* Escalation actions for critical/urgent needs-attention */}
        {(message.severity === "critical" || message.severity === "urgent") && message.category === "needs-attention" && (
          <div className="flex gap-2">
            <Button
              size="sm"
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              onClick={onPageOnCall}
              title="Page on-call physician"
            >
              <Phone className="size-4" aria-hidden="true" />
              Page on-call
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={onFlagForCallback}
              title="Flag for immediate callback"
            >
              <Flag className="size-4" aria-hidden="true" />
              Flag callback
            </Button>
          </div>
        )}

        {/* Reply disclosure */}
        <details open={showReplyDisclosure} onToggle={(e) => setShowReplyDisclosure(e.currentTarget.open)} className="border-t border-border pt-4">
          <summary className="flex items-center gap-2 cursor-pointer text-sm font-medium text-foreground hover:text-foreground/80">
            <ChevronDown className="size-4" aria-hidden="true" />
            Draft a reply instead
          </summary>
          <div className="mt-4 flex flex-col gap-3">
            <textarea
              id={`reply-${message.id}`}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={2}
              placeholder="Type your reply to the patient…"
              className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
            <Button
              size="sm"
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
          </div>
        </details>

        {/* Recategorize button */}
        <Button
          size="sm"
          variant="outline"
          onClick={() => onRecategorize(message)}
          title="Move to different category"
          className="w-full"
        >
          <ArrowLeftRight className="size-4" aria-hidden="true" />
          Recategorize
        </Button>
      </div>
    </article>
  )
}
