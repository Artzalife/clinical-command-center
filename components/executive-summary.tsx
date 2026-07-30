"use client"

import { cn } from "@/lib/utils"
import type { BucketConfig, BucketId, CategoryId } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"

type ExecutiveSummaryProps = {
  buckets: BucketConfig[]
  counts: Record<CategoryId, number>
  activeFilter: BucketId | null
  onSelect: (id: BucketId | null) => void
}

export function ExecutiveSummary({
  buckets,
  counts,
  activeFilter,
  onSelect,
}: ExecutiveSummaryProps) {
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

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {buckets.map((bucket) => {
          const tone = TONE_STYLES[bucket.tone]
          const isActive = activeFilter === bucket.id
          const total = bucket.stageIds.reduce(
            (sum, stageId) => sum + (counts[stageId] ?? 0),
            0,
          )
          const autoRoutedCount = counts.routed ?? 0
          const Icon = bucket.icon
          return (
            <button
              key={bucket.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelect(isActive ? null : bucket.id)}
              className={cn(
                "group flex flex-col gap-3 rounded-2xl border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                isActive ? tone.filterActive : "border-border",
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
                  {total}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{bucket.label}</p>
                {bucket.id === "auto-routed" ? (
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    <span className="font-medium text-foreground">{autoRoutedCount}</span>{" "}
                    care-team routes · {bucket.description}
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {bucket.description}
                  </p>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
