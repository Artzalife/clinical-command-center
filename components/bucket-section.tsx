"use client"

import { cn } from "@/lib/utils"
import {
  getCategory,
  type BucketConfig,
  type CategoryId,
  type TriageMessage,
} from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"
import { CategorySection } from "@/components/category-section"

type BucketSectionProps = {
  bucket: BucketConfig
  messages: TriageMessage[]
  stageCounts: Record<CategoryId, number>
  approvedIds: Set<string>
  onApprove: (id: string, resolvedVia: string) => void
  onEdit: (id: string, text: string) => void
  onRecategorize: (message: TriageMessage) => void
  onReviewChart: (message: TriageMessage) => void
  /** Hide the parent bucket header (e.g. when a filter is active). */
  hideParentHeader?: boolean
}

export function BucketSection({
  bucket,
  messages,
  stageCounts,
  approvedIds,
  onApprove,
  onEdit,
  onRecategorize,
  onReviewChart,
  hideParentHeader = false,
}: BucketSectionProps) {
  const stages = bucket.stageIds
    .map((id) => ({
      category: getCategory(id),
      messages: messages.filter((m) => m.category === id),
    }))
    .filter((stage) => stage.messages.length > 0)

  if (stages.length === 0) return null

  const tone = TONE_STYLES[bucket.tone]
  const Icon = bucket.icon
  const total = stages.reduce((sum, stage) => sum + stage.messages.length, 0)
  const autoRoutedCount = stageCounts.routed ?? 0
  const showParentHeader = stages.length > 1 && !hideParentHeader

  return (
    <section
      aria-labelledby={showParentHeader ? `bucket-${bucket.id}` : undefined}
      className="scroll-mt-6"
    >
      {showParentHeader && (
        <div className="mb-6 flex items-center gap-3">
          <span className={cn("flex size-9 items-center justify-center rounded-xl", tone.iconWrap)}>
            <Icon className="size-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2
                id={`bucket-${bucket.id}`}
                className="text-lg font-semibold tracking-tight text-foreground"
              >
                {bucket.label}
              </h2>
              <span
                className={cn(
                  "flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-semibold",
                  tone.iconWrap,
                )}
              >
                {total}
              </span>
              {bucket.id === "auto-routed" && autoRoutedCount > 0 && (
                <span className="text-xs font-medium text-muted-foreground">
                  {autoRoutedCount} auto-routed
                </span>
              )}
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">{bucket.description}</p>
          </div>
        </div>
      )}

      <div className={cn("flex flex-col", showParentHeader ? "gap-8" : "gap-10")}>
        {stages.map(({ category, messages: stageMessages }) => (
          <CategorySection
            key={category.id}
            category={category}
            messages={stageMessages}
            approvedIds={approvedIds}
            onApprove={onApprove}
            onEdit={onEdit}
            onRecategorize={onRecategorize}
            onReviewChart={onReviewChart}
            nested={showParentHeader}
          />
        ))}
      </div>
    </section>
  )
}
