"use client"

import { useState } from "react"
import { Menu } from "@base-ui/react/menu"
import {
  Check,
  ArrowLeftRight,
  TriangleAlert,
  Phone,
  Flag,
  ChevronDown,
  FileText,
  X,
  Send,
  Pill,
  Bell,
  CalendarPlus,
  MessageCircleQuestion,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { ActionIcon, CardAction, TriageMessage } from "@/lib/triage"

const SEND_DESTINATIONS = [
  { id: "portal", label: "Send to patient portal" },
  { id: "on-call", label: "Send to on-call" },
  { id: "custom", label: "Custom" },
] as const

type MessageCardProps = {
  message: TriageMessage
  approved: boolean
  onApprove: (id: string, resolvedVia: string) => void
  onEdit: (id: string, text: string) => void
  onRecategorize: (message: TriageMessage) => void
  onReviewChart: (message: TriageMessage) => void
}

const ACTION_ICONS: Record<ActionIcon, LucideIcon> = {
  phone: Phone,
  flag: Flag,
  check: Check,
  send: Send,
  pill: Pill,
  bell: Bell,
  calendar: CalendarPlus,
  "message-question": MessageCircleQuestion,
}

function formatAlertAge(receivedAt: string): string {
  const minMatch = receivedAt.match(/(\d+)\s*min/)
  if (minMatch) return `${minMatch[1]}m ago`
  const hrMatch = receivedAt.match(/(\d+)\s*hr/)
  if (hrMatch) return `${hrMatch[1]}h ago`
  return receivedAt
}

function channelLabel(_channel: TriageMessage["channel"]): string {
  return "Portal message"
}

function bodySourceLabel(source: NonNullable<TriageMessage["bodySource"]>): string {
  if (source === "patient-summary") return "Summarized from patient"
  return "From patient"
}

export function MessageCard({
  message,
  approved,
  onApprove,
  onEdit,
  onRecategorize,
  onReviewChart,
}: MessageCardProps) {
  const isAttention = message.category === "needs-attention"
  const showReply = message.showReply !== false
  const [draftOpen, setDraftOpen] = useState(false)
  const [draft, setDraft] = useState(message.draftReply)

  function handleAction(action: CardAction) {
    if (action.id === "recategorize") {
      onRecategorize(message)
      return
    }
    if (action.id === "approve-send") {
      onEdit(message.id, draft.trim() || message.draftReply)
    }
    onApprove(message.id, action.label)
  }

  function sendDraft(destination: (typeof SEND_DESTINATIONS)[number]) {
    onEdit(message.id, draft.trim() || message.draftReply)
    onApprove(message.id, destination.label)
    setDraftOpen(false)
  }

  const actions = [message.primaryAction, message.secondaryAction].filter(
    Boolean,
  ) as CardAction[]
  const showActions = approved || actions.length > 0

  return (
    <article
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-sm",
        approved && "opacity-70",
      )}
    >
      {/* Stripe — light grey on all cards; alert level only in red */}
      <div className="flex items-center justify-between gap-3 bg-muted/60 px-4 py-2.5">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
          <span>{channelLabel(message.channel)}</span>
          {isAttention && (
            <>
              <span className="font-medium text-muted-foreground/70" aria-hidden="true">
                –
              </span>
              <span className="inline-flex items-center gap-1 text-[#B42318]">
                <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
                {message.urgencyLabel ?? "Critical"}
              </span>
            </>
          )}
          {message.ownerLabel && (
            <>
              <span className="font-medium text-muted-foreground/70" aria-hidden="true">
                ·
              </span>
              <span className="font-medium text-foreground/80">{message.ownerLabel}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          {message.slaCountdown && (
            <span className="rounded-md bg-background/80 px-2 py-0.5 text-xs font-medium text-foreground">
              {message.slaCountdown}
            </span>
          )}
          <span>{formatAlertAge(message.receivedAt)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-5">
        {/* Patient row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
              {message.patient.initials}
            </span>
            <div>
              <p className="text-base font-semibold text-foreground">
                {message.patient.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {message.patient.age}
                {message.patient.sex} ·{" "}
                <button
                  type="button"
                  onClick={() => onReviewChart(message)}
                  className="font-medium text-primary transition-colors hover:text-primary/80"
                >
                  View thread
                </button>
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="rounded-md border-primary text-primary hover:bg-primary/5 hover:text-primary"
            onClick={() => onReviewChart(message)}
          >
            <FileText aria-hidden="true" />
            View chart
          </Button>
        </div>

        {/* Top insight: a short decision-oriented distill */}
        {message.insight ? <TextInsight insight={message.insight} /> : null}

        {/* Patient message */}
        {message.bodySource && (
          <div className="pt-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {bodySourceLabel(message.bodySource)}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground">
              {message.preview}
            </p>
          </div>
        )}

        {message.followUp && (
          <div className="rounded-md border border-border bg-muted/40 px-3.5 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-muted-foreground">
                Follow-up in the same thread
              </p>
              <span className="text-xs text-muted-foreground">
                {formatAlertAge(message.followUp.receivedAt)}
              </span>
            </div>
            <p className="mt-1 text-sm text-foreground">{message.followUp.text}</p>
            {message.followUp.duplicate && (
              <p className="mt-2 text-xs text-muted-foreground">
                Duplicate detected · original queue item retained
              </p>
            )}
          </div>
        )}

        {/* Informational cards without an insight still show the AI outcome. */}
        {(!message.bodySource || !message.insight) && (
          <p className="text-sm leading-relaxed text-foreground">
            {message.recommendation}
          </p>
        )}

        {message.guardrailNote && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Guardrail: {message.guardrailNote}
          </p>
        )}

        {/* Primary actions — omitted for informational cards with no CTAs */}
        {showActions &&
          (approved ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-approve-soft px-3 py-2 text-sm font-medium text-approve-foreground">
              <Check className="size-4" aria-hidden="true" />
              Handled
            </span>
          ) : (
            <div
              className={cn(
                "grid gap-2",
                actions.length > 1 ? "grid-cols-2" : "grid-cols-1",
              )}
            >
              {actions.map((action) => {
                const Icon = action.id === "recategorize"
                  ? ArrowLeftRight
                  : ACTION_ICONS[action.icon]
                const isOutline = action.variant === "outline"
                return (
                  <Button
                    key={action.id}
                    variant={isOutline ? "outline" : "default"}
                    className={cn(
                      "h-10 rounded-md",
                      !isOutline &&
                        "bg-primary text-primary-foreground hover:bg-primary/90",
                    )}
                    onClick={() => handleAction(action)}
                  >
                    <Icon aria-hidden="true" />
                    {action.label}
                  </Button>
                )
              })}
            </div>
          ))}

        {/* Reply footer */}
        {showReply && (
          <div className="border-t border-border pt-1">
            <button
              type="button"
              onClick={() => setDraftOpen((v) => !v)}
              className="flex w-full items-center gap-1.5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              aria-expanded={draftOpen}
            >
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  draftOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
              Reply message
            </button>
            {draftOpen && (
              <div className="pb-1">
                <p className="mb-2 text-xs text-muted-foreground">
                  AI draft — review and edit before sending
                </p>
                <label htmlFor={`draft-${message.id}`} className="sr-only">
                  Reply message
                </label>
                <textarea
                  id={`draft-${message.id}`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={5}
                  className="w-full resize-none rounded-md border border-border bg-card px-3 py-2 text-sm leading-relaxed text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                />
                <div className="mt-2 flex gap-2">
                  <Menu.Root>
                    <Menu.Trigger
                      className={cn(
                        "inline-flex h-7 items-center gap-1 rounded-md bg-primary px-2.5 text-[0.8rem] font-medium text-primary-foreground outline-none transition-all",
                        "hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50",
                      )}
                    >
                      Send
                      <ChevronDown className="size-3.5" aria-hidden="true" />
                    </Menu.Trigger>
                    <Menu.Portal>
                      <Menu.Positioner
                        className="z-50 outline-none"
                        sideOffset={4}
                      >
                        <Menu.Popup className="min-w-[11.5rem] origin-[var(--transform-origin)] rounded-md border border-border bg-card py-1 shadow-md outline-none">
                          {SEND_DESTINATIONS.map((option) => (
                            <Menu.Item
                              key={option.id}
                              onClick={() => sendDraft(option)}
                              className="cursor-pointer px-3 py-2 text-sm text-foreground outline-none data-[highlighted]:bg-muted"
                            >
                              {option.label}
                            </Menu.Item>
                          ))}
                        </Menu.Popup>
                      </Menu.Positioner>
                    </Menu.Portal>
                  </Menu.Root>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setDraft(message.draftReply)
                      setDraftOpen(false)
                    }}
                  >
                    <X aria-hidden="true" />
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

function TextInsight({
  insight,
}: {
  insight: NonNullable<TriageMessage["insight"]>
}) {
  const critical = insight.tone === "critical"
  const hasPrior = Boolean(insight.priorLabel && insight.priorValue)

  return (
    <div
      className={cn(
        "rounded-md bg-muted/40 px-4 py-3.5",
        hasPrior && "flex items-end justify-between gap-4",
      )}
    >
      <div>
        {insight.label && (
          <p className="text-xs font-medium text-muted-foreground">{insight.label}</p>
        )}
        <p
          className={cn(
            "text-base font-semibold tracking-tight",
            insight.label && "mt-0.5",
            critical ? "text-[#B42318]" : "text-foreground",
            !insight.label && !hasPrior && "leading-snug",
          )}
        >
          {insight.value}
        </p>
      </div>
      {hasPrior && (
        <div className="text-right">
          <p className="text-xs font-medium text-muted-foreground">
            {insight.priorLabel}
          </p>
          <p className="mt-0.5 text-lg font-medium text-foreground/80">
            {insight.priorValue}
          </p>
        </div>
      )}
    </div>
  )
}
