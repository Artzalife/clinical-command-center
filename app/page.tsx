"use client"

import { useMemo, useState } from "react"
import { Sparkles, X } from "lucide-react"
import {
  BUCKETS,
  INITIAL_MESSAGES,
  type BucketId,
  type CategoryId,
  type TriageMessage,
} from "@/lib/triage"
import { CommandHeader } from "@/components/command-header"
import { ExecutiveSummary } from "@/components/executive-summary"
import { BucketSection } from "@/components/bucket-section"
import { RecategorizeDialog } from "@/components/recategorize-dialog"
import { ChartPanel } from "@/components/chart-panel"
import { useResolutions } from "@/components/resolutions-provider"

export default function Page() {
  const [messages, setMessages] = useState<TriageMessage[]>(INITIAL_MESSAGES)
  const { approvedIds, lastResolvedAt, resolveMessage, hydrated } = useResolutions()
  const [activeFilter, setActiveFilter] = useState<BucketId | null>(null)
  const [recatMessage, setRecatMessage] = useState<TriageMessage | null>(null)
  const [chartMessage, setChartMessage] = useState<TriageMessage | null>(null)
  const [learnedNote, setLearnedNote] = useState<string | null>(null)

  const counts = useMemo(() => {
    const base: Record<CategoryId, number> = {
      "needs-attention": 0,
      "needs-review": 0,
      "refill-requests": 0,
      "route-to-visit": 0,
      "needs-clarification": 0,
      routed: 0,
    }
    for (const m of messages) base[m.category] += 1
    return base
  }, [messages])

  const resolvedCount = useMemo(() => {
    let count = 0
    for (const m of messages) {
      if (m.category === "routed" || approvedIds.has(m.id)) count += 1
    }
    return count
  }, [messages, approvedIds])

  const visibleBuckets = activeFilter
    ? BUCKETS.filter((bucket) => bucket.id === activeFilter)
    : BUCKETS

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
        m.id === id ? { ...m, category: next, uncertain: false, confidence: Math.max(m.confidence, 0.9) } : m,
      ),
    )
    const patient = messages.find((m) => m.id === id)?.patient.name
    if (remember && patient) {
      setLearnedNote(`Preference saved. AI will categorize messages like ${patient}'s this way going forward.`)
    }
    setRecatMessage(null)
  }

  return (
    <main className="min-h-screen pb-20">
      {hydrated ? (
        <>
          <CommandHeader
            total={messages.length}
            resolved={resolvedCount}
            lastResolvedAt={lastResolvedAt}
            physicianName="Dr. Amara Chen"
          />

          <ExecutiveSummary counts={counts} activeFilter={activeFilter} onSelect={setActiveFilter} />

          <div className="mx-auto max-w-[1400px] px-8 pt-8">
            <div className="flex flex-col gap-12">
              {visibleBuckets.map((bucket) => (
                <BucketSection
                  key={bucket.id}
                  bucket={bucket}
                  messages={messages.filter((m) => bucket.stageIds.includes(m.category))}
                  stageCounts={counts}
                  approvedIds={approvedIds}
                  onApprove={handleApprove}
                  onEdit={handleEdit}
                  onRecategorize={setRecatMessage}
                  onReviewChart={setChartMessage}
                  hideParentHeader={activeFilter !== null}
                />
              ))}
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
