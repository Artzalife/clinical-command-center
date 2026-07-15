"use client"

import { cn } from "@/lib/utils"
import { formatResolutionTime, severityClass, type ResolvedAction } from "@/lib/resolutions"

type ArchiveTableProps = {
  rows: ResolvedAction[]
}

export function ArchiveTable({ rows }: ArchiveTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card px-6 py-16 text-center">
        <p className="text-sm text-muted-foreground">No resolved messages yet.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
            <th className="px-5 py-3 font-medium">Patient · message</th>
            <th className="px-5 py-3 font-medium">Category</th>
            <th className="px-5 py-3 font-medium">Severity</th>
            <th className="px-5 py-3 font-medium">Resolved via</th>
            <th className="px-5 py-3 text-right font-medium">Time</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-border last:border-b-0">
              <td className="px-5 py-4">
                <p className="font-semibold text-foreground">{row.patientName}</p>
                <p className="mt-0.5 text-muted-foreground">{row.subject}</p>
              </td>
              <td className="px-5 py-4 text-foreground">{row.categoryLabel}</td>
              <td className={cn("px-5 py-4", severityClass(row.severity))}>
                {row.severity}
              </td>
              <td className="px-5 py-4 text-foreground">{row.resolvedVia}</td>
              <td className="px-5 py-4 text-right text-foreground">
                <time dateTime={row.resolvedAt}>{formatResolutionTime(row.resolvedAt)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
