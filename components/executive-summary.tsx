"use client"

import { useRouter } from "next/navigation"
import { SlidersHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import type { BucketConfig, BucketId, CategoryId } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"
import { Button } from "@/components/ui/button"
import { useWorkflowSetup } from "@/components/workflow-setup-provider"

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
  const router = useRouter()
  const { editSetup } = useWorkflowSetup()

  function openSettings() {
    editSetup()
    router.push("/setup")
  }

  return (
    <section aria-label="Executive summary" className="mx-auto max-w-[1400px] px-8 pt-5">
      <div className="mb-2 flex items-baseline gap-3">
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

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-2.5 sm:grid-cols-3">
          {buckets.map((bucket) => {
            const tone = TONE_STYLES[bucket.tone]
            const isActive = activeFilter === bucket.id
            const total = bucket.stageIds.reduce(
              (sum, stageId) => sum + (counts[stageId] ?? 0),
              0,
            )
            const Icon = bucket.icon
            return (
              <button
                key={bucket.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(isActive ? null : bucket.id)}
                className={cn(
                  "group flex items-start gap-3 rounded-lg border bg-card px-3 py-2.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  isActive ? tone.filterActive : "border-border",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                    tone.iconWrap,
                  )}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold leading-snug text-foreground">
                      {bucket.label}
                    </p>
                    <span className="text-lg font-semibold tabular-nums leading-none text-foreground">
                      {total}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground">
                    {bucket.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>

        <Button
          type="button"
          variant="secondary"
          onClick={openSettings}
          className="h-auto shrink-0 self-stretch px-3 sm:self-center sm:py-2.5"
        >
          <SlidersHorizontal aria-hidden="true" />
          Workflow settings
        </Button>
      </div>
    </section>
  )
}
