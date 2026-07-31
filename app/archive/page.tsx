"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { INITIAL_MESSAGES } from "@/lib/triage"
import { CommandHeader } from "@/components/command-header"
import { ArchiveTable } from "@/components/archive-table"
import { useResolutions } from "@/components/resolutions-provider"
import { useWorkflowSetup } from "@/components/workflow-setup-provider"

export default function ArchivePage() {
  const router = useRouter()
  const { completed } = useWorkflowSetup()
  const { resolutions, approvedIds, hydrated } = useResolutions()

  useEffect(() => {
    if (!completed) router.replace("/setup")
  }, [completed, router])

  if (!completed) {
    return (
      <main className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Opening workflow setup…
      </main>
    )
  }

  return (
    <main className="min-h-screen pb-20">
      <CommandHeader
        physicianName="Dr. Amara Chen"
        activeNav="archive"
        overviewCount={INITIAL_MESSAGES.length - approvedIds.size}
        inboxCount={15}
      />

      <div className="mx-auto max-w-[1400px] px-8 pt-8">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Return to Smart View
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
