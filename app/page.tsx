"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Sparkles, X } from "lucide-react"
import {
  TOTAL_INBOX_COUNT,
  UNCATEGORIZED_BUCKET,
  type BucketId,
  type CategoryId,
  type TriageMessage,
} from "@/lib/triage"
import {
  applyPrefsToMessages,
  buildOverviewTaxonomy,
} from "@/lib/workflow-setup"
import { CommandHeader } from "@/components/command-header"
import { ExecutiveSummary } from "@/components/executive-summary"
import { BucketSection } from "@/components/bucket-section"
import { RecategorizeDialog } from "@/components/recategorize-dialog"
import { ChartPanel } from "@/components/chart-panel"
import { useResolutions } from "@/components/resolutions-provider"
import { useWorkflowSetup } from "@/components/workflow-setup-provider"

export default function Page() {
  const router = useRouter()
  const { completed, prefs } = useWorkflowSetup()
  const [messages, setMessages] = useState<TriageMessage[]>([])
  const { approvedIds, resolveMessage, hydrated } = useResolutions()
  const [activeFilter, setActiveFilter] = useState<BucketId | null>(null)
  const [recatMessage, setRecatMessage] = useState<TriageMessage | null>(null)
  const [chartMessage, setChartMessage] = useState<TriageMessage | null>(null)
  const [learnedNote, setLearnedNote] = useState<string | null>(null)

  useEffect(() => {
    if (!completed || !prefs) {
      router.replace("/setup")
    }
  }, [completed, prefs, router])

  const taxonomy = useMemo(
    () => (prefs ? buildOverviewTaxonomy(prefs) : null),
    [prefs],
  )

  useEffect(() => {
    if (!prefs || !taxonomy) return
    setMessages(applyPrefsToMessages(prefs, taxonomy))
  }, [prefs, taxonomy])

  const pendingMessages = useMemo(
    () => messages.filter((m) => !approvedIds.has(m.id)),
    [messages, approvedIds],
  )

  const counts = useMemo(() => {
    const base: Record<CategoryId, number> = {
      "needs-attention": 0,
      "needs-review": 0,
      "refill-requests": 0,
      "route-to-visit": 0,
      "needs-clarification": 0,
      routed: 0,
      uncategorized: 0,
    }
    for (const m of pendingMessages) base[m.category] += 1
    return base
  }, [pendingMessages])

  const uncategorizedCount = counts.uncategorized

  const visibleBuckets = useMemo(() => {
    if (!taxonomy) return []
    if (activeFilter === "uncategorized") return []
    if (activeFilter) {
      return taxonomy.buckets.filter((bucket) => bucket.id === activeFilter)
    }
    return taxonomy.buckets
  }, [taxonomy, activeFilter])

  const uncategorizedMessages = useMemo(
    () => messages.filter((m) => m.category === "uncategorized"),
    [messages],
  )

  const showUncategorized =
    activeFilter === "uncategorized" ||
    (activeFilter === null && uncategorizedMessages.length > 0)

  function handleApprove(id: string, resolvedVia: string) {
    const message = messages.find((m) => m.id === id)
    if (!message || approvedIds.has(id)) return
    resolveMessage(message, resolvedVia)
  }

  function handleEdit(id: string, text: string) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, draftReply: text } : m)))
  }

  function handleConfirmRecategorize(id: string, next: CategoryId, remember: boolean) {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              category: next,
              uncertain: false,
              confidence: Math.max(m.confidence, 0.9),
              guardrailNote:
                next === "uncategorized"
                  ? "Outside current Smart View training — still visible here"
                  : undefined,
            }
          : m,
      ),
    )
    const patient = messages.find((m) => m.id === id)?.patient.name
    if (remember && patient) {
      setLearnedNote(`Got it — we'll organize messages like ${patient}'s this way going forward.`)
    }
    setRecatMessage(null)
  }

  if (!completed || !prefs || !taxonomy) {
    return (
      <main className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Opening workflow setup…
      </main>
    )
  }

  return (
    <main className="min-h-screen pb-20">
      {hydrated ? (
        <>
          <CommandHeader
            physicianName="Dr. Amara Chen"
            activeNav="overview"
            overviewCount={pendingMessages.length}
            inboxCount={TOTAL_INBOX_COUNT}
          />

          <ExecutiveSummary
            buckets={taxonomy.buckets}
            counts={counts}
            activeFilter={activeFilter}
            onSelect={setActiveFilter}
            uncategorizedCount={uncategorizedCount}
          />

          <div className="mx-auto max-w-[1400px] px-8 pt-5">
            <div className="flex flex-col gap-12">
              {visibleBuckets.map((bucket) => (
                <BucketSection
                  key={bucket.id}
                  bucket={bucket}
                  messages={messages.filter((m) => bucket.stageIds.includes(m.category))}
                  approvedIds={approvedIds}
                  showHeader={!activeFilter}
                  onApprove={handleApprove}
                  onEdit={handleEdit}
                  onRecategorize={setRecatMessage}
                  onReviewChart={setChartMessage}
                />
              ))}

              {showUncategorized ? (
                <BucketSection
                  bucket={UNCATEGORIZED_BUCKET}
                  messages={uncategorizedMessages}
                  approvedIds={approvedIds}
                  showHeader={activeFilter !== "uncategorized"}
                  onApprove={handleApprove}
                  onEdit={handleEdit}
                  onRecategorize={setRecatMessage}
                  onReviewChart={setChartMessage}
                />
              ) : null}
            </div>
          </div>

          <RecategorizeDialog
            message={recatMessage}
            onClose={() => setRecatMessage(null)}
            onConfirm={handleConfirmRecategorize}
          />
          <ChartPanel message={chartMessage} onClose={() => setChartMessage(null)} />

          {learnedNote && (
            <div
              role="status"
              className="fixed bottom-6 left-1/2 z-50 flex w-[min(90vw,420px)] -translate-x-1/2 items-start gap-3 rounded-xl border border-approve/25 bg-approve-soft px-4 py-3 shadow-lg"
            >
              <Sparkles className="mt-0.5 size-4 shrink-0 text-approve-foreground" aria-hidden="true" />
              <p className="flex-1 text-sm text-approve-foreground">{learnedNote}</p>
              <button
                type="button"
                onClick={() => setLearnedNote(null)}
                aria-label="Dismiss"
                className="text-approve-foreground/70 transition-colors hover:text-approve-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      ) : null}
    </main>
  )
}
