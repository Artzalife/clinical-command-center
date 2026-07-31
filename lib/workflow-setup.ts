import {
  AlertTriangle,
  CalendarPlus,
  ClipboardList,
  MessageCircleQuestion,
  Pill,
  Users,
} from "lucide-react"
import {
  PORTAL_MESSAGES,
  ROUTED_ACK_ACTIONS,
  type BucketConfig,
  type CategoryConfig,
  type CategoryId,
  type TriageMessage,
} from "@/lib/triage"

export type ClinicianRole =
  | "physician"
  | "nurse-practitioner"
  | "physician-assistant"
  | "rn"
  | "ma"
  | "therapist"
  | "front-desk"
  | "scheduler"
  | "administrator"

export const CLINICIAN_ROLES: { id: ClinicianRole; label: string }[] = [
  { id: "physician", label: "Physician" },
  { id: "nurse-practitioner", label: "Nurse Practitioner" },
  { id: "physician-assistant", label: "Physician Assistant" },
  { id: "rn", label: "Registered Nurse" },
  { id: "ma", label: "Medical Assistant" },
  { id: "therapist", label: "Therapist" },
  { id: "front-desk", label: "Front Desk" },
  { id: "scheduler", label: "Scheduler" },
  { id: "administrator", label: "Administrator" },
]

/** How the clinician typically handles a situation today. */
export type SituationAction =
  | "review-myself"
  | "quick-approval"
  | "delegate-care-team"
  | "auto-send-policy"
  | "recommend-appointment"
  | "route-triage"
  | "route-clinician"
  | "something-else"

export type SituationId =
  | "routine-refill"
  | "med-change"
  | "new-symptoms"
  | "test-request"
  | "abnormal-labs"

export type SituationChoice = {
  action: SituationAction
  customNote?: string
}

export type SituationOption = {
  id: SituationAction
  label: string
}

export const SITUATION_QUESTIONS: {
  id: SituationId
  group: string
  prompt: string
  options: SituationOption[]
}[] = [
  {
    id: "routine-refill",
    group: "Medication requests",
    prompt: "Routine refill requests",
    options: [
      { id: "review-myself", label: "Review myself" },
      { id: "quick-approval", label: "Quick approval" },
      { id: "delegate-care-team", label: "Delegate to care team" },
      { id: "auto-send-policy", label: "Auto-send per policy" },
      { id: "something-else", label: "Other" },
    ],
  },
  {
    id: "med-change",
    group: "Medication requests",
    prompt: "New meds or dose changes",
    options: [
      { id: "review-myself", label: "Review myself" },
      { id: "recommend-appointment", label: "Recommend appointment" },
      { id: "route-clinician", label: "Route to clinician" },
      { id: "something-else", label: "Other" },
    ],
  },
  {
    id: "test-request",
    group: "Labs & testing",
    prompt: "Labs or imaging requests (CT, MRI)",
    options: [
      { id: "review-myself", label: "Review myself" },
      { id: "recommend-appointment", label: "Recommend appointment" },
      { id: "delegate-care-team", label: "Delegate to care team" },
      { id: "route-triage", label: "Route to triage" },
      { id: "something-else", label: "Other" },
    ],
  },
  {
    id: "abnormal-labs",
    group: "Labs & testing",
    prompt: "Abnormal results",
    options: [
      { id: "review-myself", label: "Review myself" },
      { id: "recommend-appointment", label: "Recommend appointment" },
      { id: "route-triage", label: "Route to triage" },
      { id: "something-else", label: "Other" },
    ],
  },
  {
    id: "new-symptoms",
    group: "Scheduling & symptoms",
    prompt: "New symptoms",
    options: [
      { id: "review-myself", label: "Review myself" },
      { id: "recommend-appointment", label: "Recommend appointment" },
      { id: "route-triage", label: "Route to triage" },
      { id: "something-else", label: "Other" },
    ],
  },
]

export type OutcomeId = "routine-refill" | "new-symptoms" | "med-change"

export type PriorityItemId =
  | "urgent-clinical"
  | "quick-wins"
  | "approaching-sla"
  | "appointment-recommendations"
  | "lab-review"
  | "medication-requests"

export const PRIORITY_ITEMS: { id: PriorityItemId; label: string }[] = [
  { id: "urgent-clinical", label: "Urgent clinical concerns" },
  { id: "quick-wins", label: "Routine work that can be completed quickly" },
  {
    id: "approaching-sla",
    label: "Messages waiting longest or nearing response goal",
  },
  {
    id: "appointment-recommendations",
    label: "Messages where a visit is recommended",
  },
  { id: "lab-review", label: "Patient questions on lab results" },
  { id: "medication-requests", label: "Patient refill requests" },
]

/** Always stays first; cannot be reordered or hidden. */
export const LOCKED_PRIORITY_ID: PriorityItemId = "urgent-clinical"

export const DEFAULT_PRIORITY_ORDER: string[] = PRIORITY_ITEMS.map((item) => item.id)

export function isCatalogPriority(id: string): id is PriorityItemId {
  return PRIORITY_ITEMS.some((item) => item.id === id)
}

export function priorityLabel(id: string): string {
  return PRIORITY_ITEMS.find((item) => item.id === id)?.label ?? id
}

/** Keep locked urgent clinical concerns pinned at the top when present. */
export function withLockedPriorityFirst(order: string[]): string[] {
  // Migrate legacy "longest-waiting" into the combined approaching-sla item.
  const migrated = order.map((id) =>
    id === "longest-waiting" ? "approaching-sla" : id,
  )
  const deduped: string[] = []
  for (const id of migrated) {
    if (!deduped.includes(id)) deduped.push(id)
  }
  const withoutLocked = deduped.filter((id) => id !== LOCKED_PRIORITY_ID)
  if (deduped.includes(LOCKED_PRIORITY_ID)) {
    return [LOCKED_PRIORITY_ID, ...withoutLocked]
  }
  return [LOCKED_PRIORITY_ID, ...withoutLocked]
}

export type ResponseSla = "24-hours" | "48-hours" | "org-default"

export type AttentionSignalId =
  | "chest-pain"
  | "bleeding"
  | "neurologic"
  | "pregnancy"
  | "mental-health"

export const ATTENTION_SIGNALS: { id: AttentionSignalId; label: string }[] = [
  { id: "chest-pain", label: "Chest pain" },
  { id: "bleeding", label: "Bleeding" },
  { id: "neurologic", label: "Neurologic symptoms" },
  { id: "pregnancy", label: "Pregnancy concerns" },
  { id: "mental-health", label: "Mental health crisis" },
]

export type AutomationMode =
  | "recommend-only"
  | "route-high-confidence-admin"
  | "org-approved-auto-routing"

export type WorkflowPrefs = {
  role: ClinicianRole
  situations: Record<SituationId, SituationChoice>
  outcomes: Record<OutcomeId, SituationChoice>
  priorityOrder: string[]
  responseSla: ResponseSla
  alwaysAttention: Record<AttentionSignalId, boolean>
  customUrgentLabels: string[]
  automationMode: AutomationMode
  safetyAcknowledged: boolean
}

export const SETUP_STEPS = [
  "welcome",
  "about",
  "situations",
  "priorities",
  "automation",
  "safety",
] as const

export type SetupStepId = (typeof SETUP_STEPS)[number]

export const SETUP_STEP_LABELS: Record<SetupStepId, string> = {
  welcome: "Welcome",
  about: "About you",
  situations: "Common situations",
  priorities: "Priorities",
  automation: "Assistant help",
  safety: "Safety",
}

export const PHYSICIAN_DEFAULTS: WorkflowPrefs = {
  role: "physician",
  situations: {
    "routine-refill": { action: "quick-approval" },
    "med-change": { action: "recommend-appointment" },
    "new-symptoms": { action: "recommend-appointment" },
    "test-request": { action: "review-myself" },
    "abnormal-labs": { action: "review-myself" },
  },
  outcomes: {
    "routine-refill": { action: "quick-approval" },
    "new-symptoms": { action: "recommend-appointment" },
    "med-change": { action: "recommend-appointment" },
  },
  priorityOrder: DEFAULT_PRIORITY_ORDER,
  responseSla: "24-hours",
  alwaysAttention: {
    "chest-pain": true,
    bleeding: true,
    neurologic: true,
    pregnancy: true,
    "mental-health": true,
  },
  customUrgentLabels: [],
  automationMode: "recommend-only",
  safetyAcknowledged: false,
}

export const SAFETY_COMMITMENTS = [
  "AI never diagnoses",
  "AI never invents information",
  "AI never hides messages",
  "Uncertain messages remain uncategorized",
  "Every recommendation is explainable",
] as const

export type OverviewTaxonomy = {
  categories: CategoryConfig[]
  buckets: BucketConfig[]
  guardrails: string[]
  slaLabel: string
  automationLabel: string
  priorityLabel: string
}

export function formatSlaLabel(prefs: WorkflowPrefs): string {
  switch (prefs.responseSla) {
    case "24-hours":
      return "Respond within 24 hours"
    case "48-hours":
      return "Respond within 48 hours"
    case "org-default":
      return "Organization response target"
  }
}

export function formatAutomationLabel(mode: AutomationMode): string {
  switch (mode) {
    case "recommend-only":
      return "Recommend only — you review everything before action"
    case "route-high-confidence-admin":
      return "Assist with routine administrative work"
    case "org-approved-auto-routing":
      return "Follow organization-approved workflows"
  }
}

export function formatPriorityLabel(prefs: WorkflowPrefs): string {
  const top = prefs.priorityOrder[0]
  if (!top) return "Urgent clinical concerns"
  return priorityLabel(top)
}

export function primaryPriority(prefs: WorkflowPrefs): PriorityItemId {
  const first = prefs.priorityOrder.find(isCatalogPriority)
  return first ?? "urgent-clinical"
}

export type PrefsSummarySectionId =
  | "about"
  | "situations"
  | "priorities"
  | "automation"

export type PrefsSummarySection = {
  id: PrefsSummarySectionId
  title: string
  lines: string[]
}

/** Plain-language summary of what the clinician taught the assistant. */
export function formatPrefsSummary(prefs: WorkflowPrefs): PrefsSummarySection[] {
  const roleLabel =
    CLINICIAN_ROLES.find((role) => role.id === prefs.role)?.label ?? prefs.role

  const situationLines = SITUATION_QUESTIONS.map((question) => {
    const choice = prefs.situations[question.id] ?? PHYSICIAN_DEFAULTS.situations[question.id]
    const optionLabel =
      question.options.find((option) => option.id === choice.action)?.label ??
      actionLabel(choice.action)
    const note =
      choice.action === "something-else" && choice.customNote?.trim()
        ? ` (${choice.customNote.trim()})`
        : ""
    return `${question.prompt}: ${optionLabel}${note}`
  })

  const priorityLines = prefs.priorityOrder.map((id, index) => {
    return `${index + 1}. ${priorityLabel(id)}`
  })

  const urgentLabels = [
    ...ATTENTION_SIGNALS.filter((signal) => prefs.alwaysAttention[signal.id]).map(
      (signal) => signal.label,
    ),
    ...prefs.customUrgentLabels.map((label) => label.trim()).filter(Boolean),
  ]
  const urgentLine =
    urgentLabels.length > 0
      ? `Always marked urgent: ${urgentLabels.join(", ")}`
      : "Always marked urgent: none selected"

  return [
    {
      id: "about",
      title: "Role",
      lines: [roleLabel],
    },
    {
      id: "situations",
      title: "How you handle common situations",
      lines: situationLines,
    },
    {
      id: "priorities",
      title: "Focus order",
      lines: [...priorityLines, urgentLine],
    },
    {
      id: "automation",
      title: "Assistance level",
      lines: [formatAutomationLabel(prefs.automationMode)],
    },
  ]
}

function actionLabel(action: SituationAction): string {
  switch (action) {
    case "review-myself":
      return "You review"
    case "quick-approval":
      return "Quick approval"
    case "delegate-care-team":
      return "Care team"
    case "auto-send-policy":
      return "Policy auto-send"
    case "recommend-appointment":
      return "Suggest appointment"
    case "route-triage":
      return "Triage"
    case "route-clinician":
      return "Clinician route"
    case "something-else":
      return "Custom"
  }
}

function effectiveOutcome(
  prefs: WorkflowPrefs,
  id: OutcomeId,
): SituationAction {
  return prefs.outcomes[id]?.action ?? prefs.situations[id]?.action ?? "review-myself"
}

function slaCountdown(receivedAt: string, prefs: WorkflowPrefs): string {
  const hours =
    prefs.responseSla === "48-hours" ? 48 : prefs.responseSla === "org-default" ? 36 : 24
  const minMatch = receivedAt.match(/(\d+)\s*min/)
  const hrMatch = receivedAt.match(/(\d+)\s*hr/)
  const elapsedHours = minMatch
    ? Number(minMatch[1]) / 60
    : hrMatch
      ? Number(hrMatch[1])
      : 1
  const remaining = Math.max(0, hours - elapsedHours)
  if (remaining < 1) return "Response target soon"
  if (remaining < 24) return `${Math.ceil(remaining)}h to response target`
  return `${Math.ceil(remaining / 24)}d to response target`
}

function attentionLabels(prefs: WorkflowPrefs): string[] {
  return prefs.priorityOrder
    .slice(0, 3)
    .map((id) => priorityLabel(id))
}

export function buildOverviewTaxonomy(prefs: WorkflowPrefs): OverviewTaxonomy {
  const refillOutcome = effectiveOutcome(prefs, "routine-refill")
  const medChangeOutcome = effectiveOutcome(prefs, "med-change")
  const symptomsOutcome = effectiveOutcome(prefs, "new-symptoms")
  const topPriority = primaryPriority(prefs)
  const attention = attentionLabels(prefs)

  const refillLabel =
    refillOutcome === "quick-approval" || refillOutcome === "review-myself"
      ? "Routine Refills"
      : refillOutcome === "delegate-care-team" || refillOutcome === "auto-send-policy"
        ? "Refills → Care Team"
        : "Refill Requests"

  const visitLabel =
    medChangeOutcome === "recommend-appointment" ||
    symptomsOutcome === "recommend-appointment"
      ? "Suggested Appointments"
      : "Route to Visit"

  const reviewLabel =
    topPriority === "quick-wins"
      ? "Quick Completions"
      : topPriority === "approaching-sla"
        ? "Time-Sensitive"
        : topPriority === "lab-review"
          ? "Lab Review"
          : topPriority === "medication-requests"
            ? "Medication Requests"
            : "Your Review"

  const categories: CategoryConfig[] = [
    {
      id: "needs-attention",
      label: "Needs Your Attention",
      description:
        attention.length > 0
          ? `Focus order: ${attention.join(" · ")}`
          : "Clinical risk requires action now",
      tone: "attention",
      icon: AlertTriangle,
    },
    {
      id: "needs-review",
      label: reviewLabel,
      description: `From your workflow · prioritize ${formatPriorityLabel(prefs).toLowerCase()}`,
      tone: "review",
      icon: ClipboardList,
    },
    {
      id: "refill-requests",
      label: refillLabel,
      description: `How you work today: ${actionLabel(refillOutcome).toLowerCase()}`,
      tone: "refill",
      icon: Pill,
    },
    {
      id: "route-to-visit",
      label: visitLabel,
      description:
        medChangeOutcome === "recommend-appointment" ||
        symptomsOutcome === "recommend-appointment"
          ? "Situations you usually handle with a visit"
          : "Needs assessment before messaging alone",
      tone: "visit",
      icon: CalendarPlus,
    },
    {
      id: "needs-clarification",
      label: "Needs Clarification",
      description: "Uncertain situations are never automatically categorized",
      tone: "clarification",
      icon: MessageCircleQuestion,
    },
    {
      id: "routed",
      label:
        prefs.automationMode === "recommend-only"
          ? "Routed for Your Team"
          : "Handled by Care Team",
      description: "Work taken off your plate — still visible here",
      tone: "routed",
      icon: Users,
    },
  ]

  const buckets: BucketConfig[] = [
    {
      id: "clinical-attention",
      label:
        topPriority === "urgent-clinical"
          ? "Clinical attention"
          : formatPriorityLabel(prefs),
      description: formatSlaLabel(prefs),
      tone: "attention",
      icon: AlertTriangle,
      stageIds: ["needs-attention"],
    },
    {
      id: "clinical-review",
      label: "Needs your review",
      description:
        reviewLabel === "Your Review"
          ? "Non-urgent clinical follow-ups and clarifications"
          : `Includes ${reviewLabel.toLowerCase()} and clarifications`,
      tone: "review",
      icon: ClipboardList,
      stageIds: ["needs-review", "needs-clarification"],
    },
    {
      id: "refill-requests",
      label: refillLabel,
      description: actionLabel(refillOutcome),
      tone: "refill",
      icon: Pill,
      stageIds: ["refill-requests"],
    },
    {
      id: "auto-routed",
      label: "Appointments and routing",
      description: "Quick actions suggested",
      tone: "routed",
      icon: Users,
      stageIds: ["route-to-visit", "routed"],
    },
  ]

  const guardrails = [
    ...SAFETY_COMMITMENTS,
    formatAutomationLabel(prefs.automationMode),
    "Clinical decisions are never automated.",
    "Uncertain situations stay uncategorized until you decide.",
  ]

  return {
    categories,
    buckets,
    guardrails,
    slaLabel: formatSlaLabel(prefs),
    automationLabel: formatAutomationLabel(prefs.automationMode),
    priorityLabel: formatPriorityLabel(prefs),
  }
}

const MESSAGE_TYPE_BY_ID: Record<
  string,
  | "clinical-urgent"
  | "routine-refill"
  | "med-change"
  | "new-symptoms"
  | "review"
  | "clarification"
  | "admin-route"
> = {
  "attention-hemoptysis": "clinical-urgent",
  "attention-pediatric-fever": "clinical-urgent",
  "review-buried-request": "review",
  "review-medication-question": "review",
  "refill-lisinopril": "routine-refill",
  "visit-uti": "new-symptoms",
  "visit-dose-change": "med-change",
  "clarification-call-me": "clarification",
  "routed-fmla": "admin-route",
  "routed-reschedule": "admin-route",
}

export function applyPrefsToMessages(
  prefs: WorkflowPrefs,
  taxonomy: OverviewTaxonomy,
  source: TriageMessage[] = PORTAL_MESSAGES,
): TriageMessage[] {
  const refillOutcome = effectiveOutcome(prefs, "routine-refill")
  const medChangeOutcome = effectiveOutcome(prefs, "med-change")
  const symptomsOutcome = effectiveOutcome(prefs, "new-symptoms")
  const autoAdmin =
    prefs.automationMode === "route-high-confidence-admin" ||
    prefs.automationMode === "org-approved-auto-routing"
  const topPriority = primaryPriority(prefs)

  return source.map((message) => {
    const typeTag = MESSAGE_TYPE_BY_ID[message.id]
    const next: TriageMessage = {
      ...message,
      slaCountdown: slaCountdown(message.receivedAt, prefs),
    }

    if (message.category === "uncategorized" || !typeTag) {
      next.ownerLabel = "Unassigned"
      next.guardrailNote =
        next.guardrailNote ??
        "Outside current Smart View training — still visible here"
      return next
    }

    if (typeTag === "clarification") {
      next.ownerLabel = "Unassigned"
      next.guardrailNote = "Uncertain situations are never automatically categorized"
      next.recommendation =
        "Not enough detail yet — left uncategorized until you or the patient clarify."
      return next
    }

    if (typeTag === "clinical-urgent") {
      next.ownerLabel = "You"
      next.category = "needs-attention"
      next.insight = undefined
      next.secondaryAction = {
        id: "set-soonest-appointment",
        label: "Set soonest appointment",
        icon: "calendar",
        variant: "outline",
      }
      return next
    }

    if (typeTag === "routine-refill") {
      next.ownerLabel = actionLabel(refillOutcome)
      if (refillOutcome === "delegate-care-team" || (refillOutcome === "auto-send-policy" && autoAdmin)) {
        next.category = "routed"
        next.primaryAction = ROUTED_ACK_ACTIONS.primary
        next.secondaryAction = ROUTED_ACK_ACTIONS.secondary
        next.recommendation =
          refillOutcome === "auto-send-policy"
            ? "Matched your workflow: routine refill can follow organization policy and leave your plate."
            : "Matched your workflow: routine refills go to your care team — still visible here."
        next.insight = {
          label: "From your workflow",
          value: "Routine refill → care team",
        }
      } else {
        next.category = "refill-requests"
        next.recommendation =
          refillOutcome === "quick-approval"
            ? "Surfaced for quick approval — how you said you handle routine refills."
            : "In your review queue, based on how you handle routine refills."
        next.insight = {
          label: taxonomy.categories.find((c) => c.id === "refill-requests")?.label ?? "Routine Refills",
          value: "Protocol met · waiting on you",
        }
      }
      return next
    }

    if (typeTag === "med-change") {
      next.ownerLabel = actionLabel(medChangeOutcome)
      next.guardrailNote = "Clinical decisions are never automated"
      if (medChangeOutcome === "recommend-appointment") {
        next.category = "route-to-visit"
        next.recommendation =
          "Based on how you work: medication changes usually mean a visit — suggested here for your approval."
      } else if (
        medChangeOutcome === "route-clinician" ||
        medChangeOutcome === "delegate-care-team"
      ) {
        next.category = "routed"
        next.primaryAction = ROUTED_ACK_ACTIONS.primary
        next.secondaryAction = ROUTED_ACK_ACTIONS.secondary
        next.recommendation = "Routed per your workflow for clinician follow-up."
      } else {
        next.category = "needs-review"
        next.recommendation = "Kept in your review — you said medication changes stay with you."
      }
      return next
    }

    if (typeTag === "new-symptoms") {
      next.ownerLabel = actionLabel(symptomsOutcome)
      if (symptomsOutcome === "recommend-appointment") {
        next.category = "route-to-visit"
        next.recommendation =
          "Based on how you work: new symptoms usually lead to an appointment recommendation."
      } else if (symptomsOutcome === "route-triage") {
        next.category = "routed"
        next.primaryAction = ROUTED_ACK_ACTIONS.primary
        next.secondaryAction = ROUTED_ACK_ACTIONS.secondary
        next.recommendation = "Routed to triage per your usual workflow."
      } else {
        next.category = "needs-review"
        next.recommendation = "In your review — you prefer to look at new symptoms yourself."
      }
      return next
    }

    if (typeTag === "review") {
      next.ownerLabel = "You"
      next.category = "needs-review"
      if (topPriority === "quick-wins") {
        next.recommendation = `${message.recommendation} Prioritized as routine work you can finish quickly.`
      } else if (topPriority === "approaching-sla") {
        next.recommendation = `${message.recommendation} Prioritized by wait time and your ${taxonomy.slaLabel.toLowerCase()}.`
      }
      return next
    }

    if (typeTag === "admin-route") {
      next.ownerLabel = "Care team"
      next.category = "routed"
      next.primaryAction = ROUTED_ACK_ACTIONS.primary
      next.secondaryAction = ROUTED_ACK_ACTIONS.secondary
      if (prefs.automationMode === "recommend-only") {
        next.recommendation =
          "Recommended care-team route — still visible so you can see work leaving your plate."
      } else {
        next.recommendation =
          "Routed to your care team per your assistance level. Still visible here."
      }
      return next
    }

    return next
  })
}
