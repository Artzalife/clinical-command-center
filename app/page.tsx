"use client"

import { useMemo, useState } from "react"
import { MousePointerClick, Sparkles, X } from "lucide-react"
import {
  CATEGORIES,
  INITIAL_MESSAGES,
  type CategoryId,
  type TriageMessage,
} from "@/lib/triage"
import { CommandHeader } from "@/components/command-header"
import { ExecutiveSummary } from "@/components/executive-summary"
import { CategorySection } from "@/components/category-section"
import { RecategorizeDialog } from "@/components/recategorize-dialog"
import { ChartPanel } from "@/components/chart-panel"

export default function Page() {
  const [messages, setMessages] = useState<TriageMessage[]>(INITIAL_MESSAGES)
  const [approvedIds, setApprovedIds] = useState<Set<string>>(new Set())
  const [activeFilter, setActiveFilter] = useState<CategoryId | null>(null)
  const [recatMessage, setRecatMessage] = useState<TriageMessage | null>(null)
  const [chartMessage, setChartMessage] = useState<TriageMessage | null>(null)
  const [learnedNote, setLearnedNote] = useState<string | null>(null)

  const counts = useMemo(() => {
    const base: Record<CategoryId, number> = {
      "needs-attention": 0,
      "needs-review": 0,
      "ready-to-approve": 0,
      routed: 0,
      waiting: 0,
    }
    for (const m of messages) base[m.category] += 1
    return base
  }, [messages])

  const visibleCategories = activeFilter
    ? CATEGORIES.filter((c) => c.id === activeFilter)
    : []

  function handleApprove(id: string) {
    setApprovedIds((prev) => new Set(prev).add(id))
  }

  function handleEdit(id: string, text: string) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, recommendation: text } : m)))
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
      <CommandHeader total={messages.length} autoHandled={counts.routed + counts.waiting} physicianName="Dr. Amara Chen" />

      <ExecutiveSummary counts={counts} activeFilter={activeFilter} onSelect={setActiveFilter} />

      <div className="mx-auto max-w-[1400px] px-8 pt-8">
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3">
          <Sparkles className="size-4 text-primary" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">
            AI has triaged every message and organized your work by category. Choose a category
            above to open its messages — you don&apos;t need to sort anything manually.
          </p>
        </div>

        {activeFilter ? (
          <div className="flex flex-col gap-10">
            {visibleCategories.map((category) => (
              <CategorySection
                key={category.id}
                category={category}
                messages={messages.filter((m) => m.category === category.id)}
                approvedIds={approvedIds}
                onApprove={handleApprove}
                onEdit={handleEdit}
                onRecategorize={setRecatMessage}
                onReviewChart={setChartMessage}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/50 px-6 py-20 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted">
              <MousePointerClick className="size-5 text-muted-foreground" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              Pick where you want to start
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              Select a category above to open its queue. Start with{" "}
              <button
                type="button"
                onClick={() => setActiveFilter("needs-attention")}
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                Needs Attention
              </button>{" "}
              if you want the most time-sensitive messages first.
            </p>
          </div>
        )}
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
    </main>
  )
}
