"use client"

import { useState } from "react"
import { ChevronDown, Lightbulb, ArrowLeftRight, FileText, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCategory, getPrimaryAction, type TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"
import { ConfidenceMeter } from "@/components/confidence-meter"

/**
 * Variant C — "Split panel"
 * Two columns on wide screens: the patient conversation on the left, a quiet
 * action rail on the right. Reasoning is a disclosure in the action rail so
 * the message stays the focus.
 */
export function VariantC({ message }: { message: TriageMessage }) {
  const category = getCategory(message.category)
  const tone = TONE_STYLES[category.tone]
  const action = getPrimaryAction(message.category)
  const [reasonOpen, setReasonOpen] = useState(false)
  const [reply, setReply] = useState(message.suggestedReply ?? "")

  return (
    <article className="grid grid-cols-1 overflow-hidden rounded-lg border border-border bg-card md:grid-cols-[1.6fr_1fr]">
      {/* Left: conversation */}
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

        <div>
          <label
            htmlFor={`reply-c-${message.id}`}
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Your reply
          </label>
          <textarea
            id={`reply-c-${message.id}`}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={3}
            placeholder="Type your reply to the patient…"
            className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>
      </div>

      {/* Right: action rail */}
      <div className="flex flex-col gap-3 border-t border-border bg-muted/30 p-5 md:border-l md:border-t-0">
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

        <div className="mt-auto flex flex-col gap-2 pt-2">
          <Button size="sm" className="w-full">
            <Send aria-hidden="true" />
            {action.label}
          </Button>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="flex-1">
              <ArrowLeftRight aria-hidden="true" />
              Recategorize
            </Button>
            <Button size="sm" variant="ghost" className="flex-1">
              <FileText aria-hidden="true" />
              Chart
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
