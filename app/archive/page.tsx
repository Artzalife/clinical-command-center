"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { CommandHeader } from "@/components/command-header"
import { ArchiveTable } from "@/components/archive-table"
import { useResolutions } from "@/components/resolutions-provider"

export default function ArchivePage() {
  const { resolutions, approvedIds, hydrated } = useResolutions()

  return (
    <main className="min-h-screen pb-20">
      <CommandHeader
        total={0}
        resolved={approvedIds.size}
        lastResolvedAt={null}
        physicianName="Dr. Amara Chen"
        showProgress={false}
      />

      <div className="mx-auto max-w-[1400px] px-8 pt-8">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Return to message center
        </Link>

        <h2 className="mb-4 text-sm font-medium text-muted-foreground">Archive</h2>

        {hydrated ? (
          <ArchiveTable rows={resolutions} />
        ) : (
          <div className="rounded-lg border border-border bg-card px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">Loading archive…</p>
          </div>
        )}
      </div>
    </main>
  )
}
