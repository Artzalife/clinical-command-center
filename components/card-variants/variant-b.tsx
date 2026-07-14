"use client"

import { useState } from "react"
import { ChevronRight, Reply, ArrowLeftRight, FileText, Send, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCategory, getPrimaryAction, type TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"
import { ConfidenceMeter } from "@/components/confidence-meter"

/**
 * Variant B — "Compact triage row"
 * Dense, glanceable card with a thin category rail. The reply composer stays
 * collapsed until the physician chooses to act, minimizing visual noise while
 * scanning a queue.
 */
export function VariantB({ message }: { message: TriageMessage }) {
  const category = getCategory(message.category)
  const tone = TONE_STYLES[category.tone]
  const action = getPrimaryAction(message.category)
  const [reasonOpen, setReasonOpen] = useState(false)
  const [composing, setComposing] = useState(false)
  const [reply, setReply] = useState(message.suggestedReply ?? "")

  return (
    <article className="flex overflow-hidden rounded-lg border border-border bg-card">
      <span className={cn("w-1 shrink-0", tone.meter)} aria-hidden="true" />
      <div className="flex-1 p-4">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
            {message.patient.initials}
          </span>
          <p className="text-sm font-semibold text-foreground">{message.patient.name}</p>
          <span className="text-xs text-muted-foreground">
            {message.patient.age}
            {message.patient.sex}
          </span>
          <span className="ml-auto text-xs text-muted-foreground/80">{message.receivedAt}</span>
        </div>

        <p className="mt-2.5 text-sm font-medium text-foreground">{message.subject}</p>
        <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{message.preview}</p>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {message.reasoning.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground"
            >
              {tag}
            </span>
          ))}
          <span className="ml-auto">
            <ConfidenceMeter value={message.confidence} tone={category.tone} />
          </span>
        </div>

        {/* Reason inline disclosure */}
        <button
          type="button"
          onClick={() => setReasonOpen((v) => !v)}
          aria-expanded={reasonOpen}
          className="mt-2.5 flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronRight
            className={cn("size-3.5 transition-transform", tone.icon, reasonOpen && "rotate-90")}
            aria-hidden="true"
          />
          Reason
        </button>
        {reasonOpen && (
          <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{message.recommendation}</p>
        )}

        {composing ? (
          <div className="mt-3">
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={3}
              placeholder="Type your reply to the patient…"
              className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
            <div className="mt-2 flex items-center gap-2">
              <Button size="sm">
                <Send aria-hidden="true" />
                {action.label}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setComposing(false)}>
                <X aria-hidden="true" />
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-2">
            <Button size="sm" onClick={() => setComposing(true)}>
              <Reply aria-hidden="true" />
              {action.label}
            </Button>
            <Button size="sm" variant="ghost">
              <ArrowLeftRight aria-hidden="true" />
              Recategorize
            </Button>
            <Button size="sm" variant="ghost" className="ml-auto">
              <FileText aria-hidden="true" />
              Chart
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}
