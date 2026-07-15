import { getCategory, type CategoryId, type TriageMessage } from "@/lib/triage"

export type ResolvedAction = {
  id: string
  messageId?: string
  patientName: string
  subject: string
  categoryId: CategoryId
  categoryLabel: string
  severity: string
  resolvedVia: string
  resolvedAt: string
}

const APPROVED_IDS_KEY = "pmc-approved-ids"
const RESOLUTIONS_KEY = "pmc-resolutions"

function todayAt(hour: number, minute: number): string {
  const d = new Date()
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

/** Demo history shown before any live session actions. */
export const SEEDED_RESOLUTIONS: ResolvedAction[] = [
  {
    id: "seed-1",
    patientName: "James Kim",
    subject: "Refill request, lisinopril",
    categoryId: "ready-to-approve",
    categoryLabel: "Ready to Approve",
    severity: "Routine",
    resolvedVia: "Approved",
    resolvedAt: todayAt(10, 42),
  },
  {
    id: "seed-2",
    patientName: "Sarah Patel",
    subject: "Follow-up on rash, photo attached",
    categoryId: "needs-review",
    categoryLabel: "Needs Review",
    severity: "Urgent",
    resolvedVia: "Replied",
    resolvedAt: todayAt(10, 15),
  },
  {
    id: "seed-3",
    patientName: "Derek Holt",
    subject: "Sudden vision changes, one eye",
    categoryId: "needs-attention",
    categoryLabel: "Needs Attention",
    severity: "Critical",
    resolvedVia: "Paged on-call",
    resolvedAt: todayAt(9, 50),
  },
  {
    id: "seed-4",
    patientName: "Priya Nair",
    subject: "Atorvastatin, 90-day continuation",
    categoryId: "ready-to-approve",
    categoryLabel: "Ready to Approve",
    severity: "Routine",
    resolvedVia: "Batch approved",
    resolvedAt: todayAt(9, 30),
  },
]

export function getSeverity(message: TriageMessage): string {
  return message.urgencyLabel ?? "Routine"
}

export function messageToResolution(
  message: TriageMessage,
  resolvedVia: string,
  resolvedAt: Date,
): ResolvedAction {
  const category = getCategory(message.category)
  return {
    id: `${message.id}-${resolvedAt.getTime()}`,
    messageId: message.id,
    patientName: message.patient.name,
    subject: message.subject,
    categoryId: message.category,
    categoryLabel: category.label,
    severity: getSeverity(message),
    resolvedVia,
    resolvedAt: resolvedAt.toISOString(),
  }
}

export function formatResolutionTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  })
}

export function loadApprovedIds(): Set<string> {
  if (typeof window === "undefined") return new Set()
  try {
    const raw = localStorage.getItem(APPROVED_IDS_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw) as string[]
    return new Set(parsed)
  } catch {
    return new Set()
  }
}

export function saveApprovedIds(ids: Set<string>) {
  localStorage.setItem(APPROVED_IDS_KEY, JSON.stringify([...ids]))
}

export function loadStoredResolutions(): ResolvedAction[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(RESOLUTIONS_KEY)
    if (!raw) return []
    return JSON.parse(raw) as ResolvedAction[]
  } catch {
    return []
  }
}

export function saveStoredResolutions(resolutions: ResolvedAction[]) {
  localStorage.setItem(RESOLUTIONS_KEY, JSON.stringify(resolutions))
}

export function mergeResolutions(stored: ResolvedAction[]): ResolvedAction[] {
  return [...stored, ...SEEDED_RESOLUTIONS].sort(
    (a, b) => new Date(b.resolvedAt).getTime() - new Date(a.resolvedAt).getTime(),
  )
}

export function severityClass(severity: string): string {
  if (severity === "Critical") return "text-[#B42318] font-medium"
  if (severity === "Urgent") return "text-[#B54708] font-medium"
  return "text-foreground"
}
