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

// Versioned keys intentionally start the revised taxonomy with clean demo state.
const APPROVED_IDS_KEY = "pmc-v2-approved-ids"
const RESOLUTIONS_KEY = "pmc-v2-resolutions"

function todayAt(hour: number, minute: number): string {
  const d = new Date()
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

/** Demo history shown before any live session actions. */
export const SEEDED_RESOLUTIONS: ResolvedAction[] = [
  {
    id: "auto-routed-fmla",
    messageId: "routed-fmla",
    patientName: "Sarah Patel",
    subject: "FMLA paperwork for surgery",
    categoryId: "routed",
    categoryLabel: "Routed to Care Team",
    severity: "Routine",
    resolvedVia: "Auto-routed to forms team",
    resolvedAt: todayAt(9, 42),
  },
  {
    id: "auto-routed-reschedule",
    messageId: "routed-reschedule",
    patientName: "Derek Holt",
    subject: "Reschedule next week's appointment",
    categoryId: "routed",
    categoryLabel: "Routed to Care Team",
    severity: "Routine",
    resolvedVia: "Auto-routed to scheduling",
    resolvedAt: todayAt(9, 35),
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
