"use client"

import type { BucketConfig, CategoryConfig, TriageMessage } from "@/lib/triage"
import { CategorySection } from "@/components/category-section"

type BucketSectionProps = {
  bucket: BucketConfig
  categories: CategoryConfig[]
  messages: TriageMessage[]
  approvedIds: Set<string>
  onApprove: (id: string, resolvedVia: string) => void
  onEdit: (id: string, text: string) => void
  onRecategorize: (message: TriageMessage) => void
  onReviewChart: (message: TriageMessage) => void
}

export function BucketSection({
  bucket,
  categories,
  messages,
  approvedIds,
  onApprove,
  onEdit,
  onRecategorize,
  onReviewChart,
}: BucketSectionProps) {
  const stages = bucket.stageIds
    .map((id) => ({
      category: categories.find((c) => c.id === id) ?? categories[0],
      messages: messages.filter((m) => m.category === id),
    }))
    .filter((stage) => stage.messages.length > 0)

  if (stages.length === 0) return null

  return (
    <section className="scroll-mt-6">
      <div className="flex flex-col gap-10">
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
          />
        ))}
      </div>
    </section>
  )
}
