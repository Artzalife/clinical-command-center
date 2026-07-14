"use client"

import { cn } from "@/lib/utils"
import { CATEGORIES, getMessageAgeMins, type CategoryId, type TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"

type ExecutiveSummaryProps = {
  messages: TriageMessage[]
  activeFilter: CategoryId | null
  onSelect: (id: CategoryId | null) => void
}

export function ExecutiveSummary({ messages, activeFilter, onSelect }: ExecutiveSummaryProps) {
  // Calculate oldest unaddressed message age for each category
  function getOldestAge(categoryId: CategoryId): number | null {
    const categoryMsgs = messages.filter((m) => m.category === categoryId)
    if (categoryMsgs.length === 0) return null
    const ages = categoryMsgs.map((m) => getMessageAgeMins(m))
    return Math.max(...ages)
  }
  return (
    <section aria-label="Executive summary" className="mx-auto max-w-[1400px] px-8 pt-6">
      {activeFilter && (
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            Clear filter
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {CATEGORIES.filter((cat) => cat.id !== "waiting").map((cat) => {
          const tone = TONE_STYLES[cat.tone]
          const isActive = activeFilter === cat.id
          const categoryMsgs = messages.filter((m) => m.category === cat.id)
          const count = categoryMsgs.length
          const oldestAge = getOldestAge(cat.id)
          const Icon = cat.icon
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelect(isActive ? null : cat.id)}
              className={cn(
                "group flex flex-col gap-2 rounded-lg border bg-card p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                isActive ? cn("border-border bg-muted/60 ring-2", tone.ring) : "border-border",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="flex size-8 items-center justify-center rounded-lg bg-muted">
                  <Icon className={cn("size-4", tone.icon)} aria-hidden="true" />
                </span>
                <div className="text-right">
                  <p className="text-xl font-semibold tabular-nums text-foreground">
                    {count}
                  </p>
                  {oldestAge !== null && (
                    <p className={cn("text-[0.7rem] font-medium", oldestAge >= 15 ? "text-attention" : oldestAge >= 5 ? "text-attention/60" : "text-muted-foreground")}>
                      {oldestAge}m old
                    </p>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">{cat.label}</p>
                <p className="mt-0.5 line-clamp-1 text-[0.65rem] leading-tight text-muted-foreground">
                  {cat.description}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
