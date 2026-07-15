"use client"

import { cn } from "@/lib/utils"
import { CATEGORIES, type CategoryId } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"

type ExecutiveSummaryProps = {
  counts: Record<CategoryId, number>
  activeFilter: CategoryId | null
  onSelect: (id: CategoryId | null) => void
}

export function ExecutiveSummary({ counts, activeFilter, onSelect }: ExecutiveSummaryProps) {
  return (
    <section aria-label="Executive summary" className="mx-auto max-w-[1400px] px-8 pt-8">
      <div className="mb-3 flex items-baseline gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Select to filter</h2>
        <button
          type="button"
          onClick={() => onSelect(null)}
          disabled={!activeFilter}
          className={cn(
            "text-sm font-medium transition-colors",
            activeFilter
              ? "text-primary hover:text-primary/80"
              : "cursor-default text-muted-foreground/50",
          )}
        >
          Clear filters
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {CATEGORIES.map((cat) => {
          const tone = TONE_STYLES[cat.tone]
          const isActive = activeFilter === cat.id
          const count = counts[cat.id] ?? 0
          const Icon = cat.icon
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelect(isActive ? null : cat.id)}
              className={cn(
                "group flex flex-col gap-3 rounded-2xl border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                isActive ? cn(tone.softBorder, tone.softBg) : "border-border",
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-xl transition-colors",
                    tone.iconWrap,
                  )}
                >
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <span className="text-2xl font-semibold tabular-nums text-foreground">
                  {count}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{cat.label}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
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
