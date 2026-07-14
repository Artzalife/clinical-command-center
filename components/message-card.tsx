"use client"

import { useState } from "react"
import { Menu } from "@base-ui/react/menu"
import {
  Check,
  Pencil,
  ArrowLeftRight,
  TriangleAlert,
  Phone,
  Flag,
  ChevronDown,
  FileText,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { TriageMessage } from "@/lib/triage"

const SEND_DESTINATIONS = [
  { id: "portal", label: "Send to patient portal" },
  { id: "on-call", label: "Send to on-call" },
  { id: "custom", label: "Custom" },
] as const

type MessageCardProps = {
  message: TriageMessage
  approved: boolean
  onApprove: (id: string) => void
  onEdit: (id: string, text: string) => void
  onRecategorize: (message: TriageMessage) => void
  onReviewChart: (message: TriageMessage) => void
}

function formatAlertAge(receivedAt: string): string {
  const minMatch = receivedAt.match(/(\d+)\s*min/)
  if (minMatch) return `${minMatch[1]}m old`
  const hrMatch = receivedAt.match(/(\d+)\s*hr/)
  if (hrMatch) return `${hrMatch[1]}h old`
  return receivedAt
}

function channelLabel(channel: TriageMessage["channel"]): string {
  if (channel === "Lab") return "Lab result"
  if (channel === "Pharmacy") return "Pharmacy"
  if (channel === "Phone") return "Phone"
  return "Portal message"
}

export function MessageCard({
  message,
  approved,
  onApprove,
  onEdit,
  onRecategorize,
  onReviewChart,
}: MessageCardProps) {
  const isCriticalLab = message.labResult?.severity === "critical"
  const [editing, setEditing] = useState(false)
  const [draftOpen, setDraftOpen] = useState(false)
  const [draft, setDraft] = useState(message.recommendation)

  function saveEdit() {
    onEdit(message.id, draft.trim() || message.recommendation)
    setEditing(false)
    setDraftOpen(false)
  }

  function sendDraft(_destination: (typeof SEND_DESTINATIONS)[number]["id"]) {
    onEdit(message.id, draft.trim() || message.recommendation)
    onApprove(message.id)
    setDraftOpen(false)
  }

  if (isCriticalLab && message.labResult) {
    const lab = message.labResult

    return (
      <article
        className={cn(
          "overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-sm",
          approved && "opacity-70",
        )}
      >
        <div className="flex items-center justify-between gap-3 bg-[#FCEBEA] px-4 py-2.5">
          <div className="flex items-center gap-2 text-[#B42318]">
            <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
            <span className="text-sm font-semibold">Critical</span>
          </div>
          <span className="text-sm font-medium text-[#B42318]">
            {formatAlertAge(message.receivedAt)}
          </span>
        </div>

        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                {message.patient.initials}
              </span>
              <div>
                <p className="text-base font-semibold text-foreground">{message.patient.name}</p>
                <p className="text-sm text-muted-foreground">
                  {message.patient.age}
                  {message.patient.sex} · {channelLabel(message.channel)}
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

          <div className="flex items-end justify-between gap-4 rounded-md bg-muted/40 px-4 py-3.5">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                {lab.name}
                <span className="font-normal text-muted-foreground/80"> · {lab.date}</span>
              </p>
              <p className="mt-0.5 text-2xl font-semibold tracking-tight text-[#B42318]">
                {lab.value}{" "}
                <span className="text-lg font-semibold">{lab.unit}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-muted-foreground">{lab.priorLabel}</p>
              <p className="mt-0.5 text-lg font-medium text-foreground/80">{lab.priorValue}</p>
            </div>
          </div>

          <p className="pb-3 text-sm leading-relaxed text-foreground">{message.recommendation}</p>

          {approved ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-approve-soft px-3 py-2 text-sm font-medium text-approve-foreground">
              <Check className="size-4" aria-hidden="true" />
              Handled
            </span>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Button
                className="h-10 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => onApprove(message.id)}
              >
                <Phone aria-hidden="true" />
                Page on-call
              </Button>
              <Button
                variant="outline"
                className="h-10 rounded-md"
                onClick={() => onApprove(message.id)}
              >
                <Flag aria-hidden="true" />
                Flag callback
              </Button>
            </div>
          )}

          <div className="border-t border-border pt-1">
            <button
              type="button"
              onClick={() => setDraftOpen((v) => !v)}
              className="flex w-full items-center gap-1.5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              aria-expanded={draftOpen}
            >
              <ChevronDown
                className={cn("size-4 transition-transform", draftOpen && "rotate-180")}
                aria-hidden="true"
              />
              Draft a reply instead
            </button>
            {draftOpen && (
              <div className="pb-1">
                <label htmlFor={`draft-${message.id}`} className="sr-only">
                  Draft reply
                </label>
                <textarea
                  id={`draft-${message.id}`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={3}
                  className="w-full resize-none rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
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
                      <Menu.Positioner className="z-50 outline-none" sideOffset={4}>
                        <Menu.Popup className="min-w-[11.5rem] origin-[var(--transform-origin)] rounded-md border border-border bg-card py-1 shadow-md outline-none">
                          {SEND_DESTINATIONS.map((option) => (
                            <Menu.Item
                              key={option.id}
                              onClick={() => sendDraft(option.id)}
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
                      setDraft(message.recommendation)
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
        </div>
      </article>
    )
  }

  return (
    <article
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-sm",
        approved && "opacity-70",
      )}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
              {message.patient.initials}
            </span>
            <div>
              <p className="text-base font-semibold text-foreground">{message.patient.name}</p>
              <p className="text-sm text-muted-foreground">
                {message.patient.age}
                {message.patient.sex} · {channelLabel(message.channel)} ·{" "}
                {formatAlertAge(message.receivedAt)}
              </p>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => onReviewChart(message)}>
            View chart
          </Button>
        </div>

        <div>
          <p className="text-sm font-medium text-foreground">{message.subject}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{message.preview}</p>
        </div>

        {editing ? (
          <div>
            <label htmlFor={`edit-${message.id}`} className="sr-only">
              Edit recommendation
            </label>
            <textarea
              id={`edit-${message.id}`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
            <div className="mt-2 flex gap-2">
              <Button size="sm" onClick={saveEdit}>
                <Check aria-hidden="true" />
                Save
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setDraft(message.recommendation)
                  setEditing(false)
                }}
              >
                <X aria-hidden="true" />
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-foreground">{message.recommendation}</p>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          {approved ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-approve-soft px-3 py-1.5 text-sm font-medium text-approve-foreground">
              <Check className="size-4" aria-hidden="true" />
              Approved
            </span>
          ) : (
            <>
              <Button size="sm" onClick={() => onApprove(message.id)}>
                <Check aria-hidden="true" />
                Approve
              </Button>
              <Button size="sm" variant="outline" onClick={() => setEditing((v) => !v)}>
                <Pencil aria-hidden="true" />
                Edit
              </Button>
              <Button size="sm" variant="outline" onClick={() => onRecategorize(message)}>
                <ArrowLeftRight aria-hidden="true" />
                Recategorize
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
