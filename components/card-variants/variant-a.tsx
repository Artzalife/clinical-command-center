"use client"

import { useState } from "react"
import { ChevronDown, Info, ArrowLeftRight, FileText, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCategory, getPrimaryAction, type TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"
import { ConfidenceMeter } from "@/components/confidence-meter"

/**
 * Variant A — "Focused reply"
 * Spacious layout that leads with the patient message and a prominent reply
 * composer. Reasoning sits quietly behind a disclosure so it never competes
 * with the message itself.
 */
export function VariantA({ message }: { message: TriageMessage }) {
  const category = getCategory(message.category)
  const tone = TONE_STYLES[category.tone]
  const action = getPrimaryAction(message.category)
  const [reasonOpen, setReasonOpen] = useState(false)
  const [reply, setReply] = useState(message.suggestedReply ?? "")

  return (
    <article className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
            {message.patient.initials}
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">{message.patient.name}</p>
            <p className="text-xs text-muted-foreground">
              {message.patient.age}
              {message.patient.sex} · {message.patient.mrn}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-muted-foreground">{message.channel}</p>
          <p className="text-xs text-muted-foreground/80">{message.receivedAt}</p>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-sm font-medium text-foreground">{message.subject}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{message.preview}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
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

      {/* Reason disclosure — icon keeps its category color, no border/background */}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setReasonOpen((v) => !v)}
          aria-expanded={reasonOpen}
          className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <Info className={cn("size-3.5", tone.icon)} aria-hidden="true" />
          Reason
          <ChevronDown
            className={cn("size-3.5 transition-transform", reasonOpen && "rotate-180")}
            aria-hidden="true"
          />
        </button>
        {reasonOpen && (
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">{message.recommendation}</p>
        )}
      </div>

      {/* Reply composer */}
      <div className="mt-4">
        <label htmlFor={`reply-a-${message.id}`} className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Your reply
        </label>
        <textarea
          id={`reply-a-${message.id}`}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={3}
          placeholder="Type your reply to the patient…"
          className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm">
          <Send aria-hidden="true" />
          {action.label}
        </Button>
        <Button size="sm" variant="outline">
          <ArrowLeftRight aria-hidden="true" />
          Recategorize
        </Button>
        <Button size="sm" variant="ghost" className="ml-auto">
          <FileText aria-hidden="true" />
          Review chart
        </Button>
      </div>
    </article>
  )
}
