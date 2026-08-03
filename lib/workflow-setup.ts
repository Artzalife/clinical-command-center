import {
  AlertTriangle,
  CalendarPlus,
  ClipboardList,
  FolderPlus,
  MessageCircleQuestion,
  Pill,
  Users,
} from "lucide-react"
import {
  PORTAL_MESSAGES,
  ROUTED_ACK_ACTIONS,
  type BucketConfig,
  type BucketId,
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

/** Lightweight help text for action chips in setup. */
export const ACTION_HELP: Record<SituationAction, string> = {
  "review-myself": "A thorough personal review before you decide.",
  "quick-approval":
    "An instant approve action for routine requests like refills or appointments.",
  "delegate-care-team": "Hand off to your care team.",
  "auto-send-policy": "Follow your practice policy for sending.",
  "recommend-appointment": "Suggest scheduling an appointment.",
  "route-triage": "Send to triage for the next step.",
  "route-clinician": "Hand off to the right clinician.",
  "something-else": "Describe your own approach.",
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
    prompt: "Concerns or questions about lab results",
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

/** Filter priorities match Smart View bucket ids (excluding uncategorized). */
export type PriorityItemId = Exclude<BucketId, "uncategorized">

export const PRIORITY_ITEMS: { id: PriorityItemId; label: string }[] = [
  { id: "clinical-attention", label: "Clinical attention" },
  { id: "clinical-review", label: "Needs your review" },
  { id: "refill-requests", label: "Routine refills" },
  { id: "auto-routed", label: "Appointments and routing" },
]

/** Always stays first; cannot be reordered or hidden. */
export const LOCKED_PRIORITY_ID: PriorityItemId = "clinical-attention"

export const DEFAULT_PRIORITY_ORDER: string[] = PRIORITY_ITEMS.map((item) => item.id)

/** Map legacy Step 4 focus areas onto the real Smart View filters. */
const LEGACY_PRIORITY_MAP: Record<string, PriorityItemId> = {
  "urgent-clinical": "clinical-attention",
  "quick-wins": "clinical-review",
  "approaching-sla": "clinical-review",
  "longest-waiting": "clinical-review",
  "lab-review": "clinical-review",
  "appointment-recommendations": "auto-routed",
  "medication-requests": "refill-requests",
}

export function isCatalogPriority(id: string): id is PriorityItemId {
  return PRIORITY_ITEMS.some((item) => item.id === id)
}

export function priorityLabel(id: string): string {
  return PRIORITY_ITEMS.find((item) => item.id === id)?.label ?? id
}

/** Keep locked clinical attention pinned at the top; migrate legacy ids. */
export function withLockedPriorityFirst(order: string[]): string[] {
  const migrated = order.map((id) => LEGACY_PRIORITY_MAP[id] ?? id)
  const deduped: string[] = []
  for (const id of migrated) {
    if (!deduped.includes(id)) deduped.push(id)
  }
  const withoutLocked = deduped.filter((id) => id !== LOCKED_PRIORITY_ID)
  return [LOCKED_PRIORITY_ID, ...withoutLocked]
}

export function isCustomFilter(id: string): boolean {
  return id !== LOCKED_PRIORITY_ID && !isCatalogPriority(id)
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

/** Situation ids and/or custom labels included in each Smart View filter. */
export type FilterContents = Record<string, string[]>

export type WorkflowPrefs = {
  role: ClinicianRole
  situations: Record<SituationId, SituationChoice>
  outcomes: Record<OutcomeId, SituationChoice>
  priorityOrder: string[]
  responseSla: ResponseSla
  alwaysAttention: Record<AttentionSignalId, boolean>
  customUrgentLabels: string[]
  filterContents: FilterContents
  /** Display-name overrides for catalog or custom category ids. */
  categoryLabels: Record<string, string>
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
  situations: "Actions",
  priorities: "Organize your inbox",
  automation: "Automation",
  safety: "Final review",
}

/** Short labels for the named progress strip. */
export const SETUP_STEP_SHORT_LABELS: Record<SetupStepId, string> = {
  welcome: "Welcome",
  about: "About",
  situations: "Actions",
  priorities: "Organize",
  automation: "Automation",
  safety: "Final review",
}

export function emptyFilterContents(): FilterContents {
  return {
    "clinical-attention": [],
    "clinical-review": [],
    "refill-requests": [],
    "auto-routed": [],
  }
}

export function isSituationId(id: string): id is SituationId {
  return SITUATION_QUESTIONS.some((question) => question.id === id)
}

export function filterContentLabel(entry: string): string {
  if (isSituationId(entry)) {
    return (
      SITUATION_QUESTIONS.find((question) => question.id === entry)?.prompt ?? entry
    )
  }
  return entry
}

/** Actions-chip label for a situation's current default action. */
export function situationActionChipLabel(
  prefs: WorkflowPrefs,
  situationId: SituationId,
): string | null {
  const choice = prefs.situations[situationId] ?? PHYSICIAN_DEFAULTS.situations[situationId]
  if (!choice) return null
  const question = SITUATION_QUESTIONS.find((item) => item.id === situationId)
  const optionLabel = question?.options.find((option) => option.id === choice.action)?.label
  if (optionLabel) {
    if (choice.action === "something-else" && choice.customNote?.trim()) {
      return choice.customNote.trim()
    }
    return optionLabel
  }
  return null
}

/** Situation request types not placed in any non-attention category. */
export function unassignedSituationIds(contents: FilterContents | undefined): SituationId[] {
  const assigned = new Set<string>()
  for (const [bucketId, entries] of Object.entries(contents ?? {})) {
    if (bucketId === LOCKED_PRIORITY_ID) continue
    for (const entry of entries) {
      if (isSituationId(entry)) assigned.add(entry)
    }
  }
  return SITUATION_QUESTIONS.map((question) => question.id).filter(
    (id) => !assigned.has(id),
  )
}

/** Map a Step 3 situation + action to the Smart View filter it belongs in. */
export function defaultFilterForSituation(
  situationId: SituationId,
  action: SituationAction,
): PriorityItemId {
  if (situationId === "routine-refill") {
    if (action === "delegate-care-team" || action === "auto-send-policy") {
      return "auto-routed"
    }
    if (action === "something-else") return "clinical-review"
    // quick-approval and review-myself stay under Routine refills
    return "refill-requests"
  }

  switch (action) {
    case "review-myself":
    case "something-else":
      return "clinical-review"
    case "quick-approval":
      return "refill-requests"
    case "recommend-appointment":
    case "delegate-care-team":
    case "route-triage":
    case "route-clinician":
    case "auto-send-policy":
      return "auto-routed"
    default:
      return "clinical-review"
  }
}

/** Prefill filter membership from Step 3 answers (Clinical attention stays signal-based). */
export function deriveFilterContents(
  situations: Record<SituationId, SituationChoice>,
): FilterContents {
  const contents = emptyFilterContents()
  for (const question of SITUATION_QUESTIONS) {
    const action = situations[question.id]?.action ?? "review-myself"
    const bucket = defaultFilterForSituation(question.id, action)
    if (bucket === "clinical-attention") continue
    if (!contents[bucket].includes(question.id)) {
      contents[bucket].push(question.id)
    }
  }
  return contents
}

export function hasFilterContents(contents: FilterContents | undefined): boolean {
  if (!contents) return false
  return PRIORITY_ITEMS.some(
    (item) => item.id !== LOCKED_PRIORITY_ID && (contents[item.id]?.length ?? 0) > 0,
  )
}

/** Human-readable includes line for Smart View bucket descriptions. */
export function formatFilterIncludes(
  prefs: WorkflowPrefs,
  bucketId: string,
): string | null {
  if (bucketId === "clinical-attention") {
    const labels = [
      ...ATTENTION_SIGNALS.filter((signal) => prefs.alwaysAttention[signal.id]).map(
        (signal) => signal.label,
      ),
      ...prefs.customUrgentLabels.map((label) => label.trim()).filter(Boolean),
    ]
    if (labels.length === 0) return null
    return `Includes: ${labels.join(" · ")}`
  }
  const entries = prefs.filterContents?.[bucketId] ?? []
  if (entries.length === 0) return null
  return `Includes: ${entries.map(filterContentLabel).join(" · ")}`
}

const DEFAULT_SITUATIONS: Record<SituationId, SituationChoice> = {
  "routine-refill": { action: "quick-approval" },
  "med-change": { action: "recommend-appointment" },
  "new-symptoms": { action: "recommend-appointment" },
  "test-request": { action: "review-myself" },
  "abnormal-labs": { action: "review-myself" },
}

export const PHYSICIAN_DEFAULTS: WorkflowPrefs = {
  role: "physician",
  situations: DEFAULT_SITUATIONS,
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
  filterContents: deriveFilterContents(DEFAULT_SITUATIONS),
  categoryLabels: {},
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
      return "Recommend only — every message stays in your review"
    case "route-high-confidence-admin":
      return "Assist with routine administrative work"
  }
}

export function formatPriorityLabel(prefs: WorkflowPrefs): string {
  const top = primaryPriority(prefs)
  return filterBucketLabel(prefs, top)
}

export function primaryPriority(prefs: WorkflowPrefs): PriorityItemId {
  const first = withLockedPriorityFirst(prefs.priorityOrder).find(isCatalogPriority)
  return first ?? LOCKED_PRIORITY_ID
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

  const priorityLines = withLockedPriorityFirst(prefs.priorityOrder).map((id, index) => {
    return `${index + 1}. ${resolveCategoryLabel(prefs, id)}`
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
      title: "Actions",
      lines: situationLines,
    },
    {
      id: "priorities",
      title: "Inbox groups",
      lines: [...priorityLines, urgentLine],
    },
    {
      id: "automation",
      title: "Assistance",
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

function deriveRefillLabel(prefs: WorkflowPrefs): string {
  const refillOutcome = effectiveOutcome(prefs, "routine-refill")
  if (refillOutcome === "quick-approval" || refillOutcome === "review-myself") {
    return "Routine refills"
  }
  if (refillOutcome === "delegate-care-team" || refillOutcome === "auto-send-policy") {
    return "Refills → Care team"
  }
  return "Refill requests"
}

/** Display label shared by Step 4 rows and Smart View filter chips. */
export function filterBucketLabel(prefs: WorkflowPrefs, id: PriorityItemId): string {
  const override = prefs.categoryLabels?.[id]?.trim()
  if (override) return override
  if (id === "refill-requests") return deriveRefillLabel(prefs)
  return priorityLabel(id)
}

/** Resolve a catalog or custom category id to its display name. */
export function resolveCategoryLabel(prefs: WorkflowPrefs, id: string): string {
  if (isCatalogPriority(id)) return filterBucketLabel(prefs, id)
  const override = prefs.categoryLabels?.[id]?.trim()
  if (override) return override
  return id
}

/** Build a unique label/id for a duplicated category. */
export function nextDuplicateCategoryId(
  prefs: WorkflowPrefs,
  sourceId: string,
): string {
  const base = resolveCategoryLabel(prefs, sourceId)
  const used = new Set(
    withLockedPriorityFirst(prefs.priorityOrder).flatMap((id) => [
      id.toLowerCase(),
      resolveCategoryLabel(prefs, id).toLowerCase(),
    ]),
  )
  const first = `Copy of ${base}`
  if (!used.has(first.toLowerCase())) return first
  let n = 2
  while (used.has(`Copy of ${base} ${n}`.toLowerCase())) n += 1
  return `Copy of ${base} ${n}`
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
  return withLockedPriorityFirst(prefs.priorityOrder)
    .filter(isCatalogPriority)
    .slice(0, 3)
    .map((id) => filterBucketLabel(prefs, id))
}

export function buildOverviewTaxonomy(prefs: WorkflowPrefs): OverviewTaxonomy {
  const refillOutcome = effectiveOutcome(prefs, "routine-refill")
  const medChangeOutcome = effectiveOutcome(prefs, "med-change")
  const symptomsOutcome = effectiveOutcome(prefs, "new-symptoms")
  const attention = attentionLabels(prefs)
  const orderedFilters = withLockedPriorityFirst(prefs.priorityOrder)

  const refillLabel = deriveRefillLabel(prefs)

  const visitLabel =
    medChangeOutcome === "recommend-appointment" ||
    symptomsOutcome === "recommend-appointment"
      ? "Suggested Appointments"
      : "Route to Visit"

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
      label: "Needs your review",
      description: "Non-urgent clinical follow-ups and clarifications",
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

  const bucketById: Record<PriorityItemId, BucketConfig> = {
    "clinical-attention": {
      id: "clinical-attention",
      label: filterBucketLabel(prefs, "clinical-attention"),
      description:
        formatFilterIncludes(prefs, "clinical-attention") ?? formatSlaLabel(prefs),
      tone: "attention",
      icon: AlertTriangle,
      stageIds: ["needs-attention"],
    },
    "clinical-review": {
      id: "clinical-review",
      label: filterBucketLabel(prefs, "clinical-review"),
      description:
        formatFilterIncludes(prefs, "clinical-review") ??
        "Non-urgent clinical follow-ups and clarifications",
      tone: "review",
      icon: ClipboardList,
      stageIds: ["needs-review", "needs-clarification"],
    },
    "refill-requests": {
      id: "refill-requests",
      label: filterBucketLabel(prefs, "refill-requests"),
      description:
        formatFilterIncludes(prefs, "refill-requests") ?? actionLabel(refillOutcome),
      tone: "refill",
      icon: Pill,
      stageIds: ["refill-requests"],
    },
    "auto-routed": {
      id: "auto-routed",
      label: filterBucketLabel(prefs, "auto-routed"),
      description:
        formatFilterIncludes(prefs, "auto-routed") ?? "Quick actions suggested",
      tone: "routed",
      icon: Users,
      stageIds: ["route-to-visit", "routed"],
    },
  }

  // Chip order and visibility come from Step 4 priorityOrder (Hide removes a chip).
  const buckets: BucketConfig[] = orderedFilters.map((id) => {
    if (isCatalogPriority(id)) return bucketById[id]
    return {
      id,
      label: id,
      description:
        formatFilterIncludes(prefs, id) ?? "Custom filter from your workflow",
      tone: "clarification" as const,
      icon: FolderPlus,
      stageIds: [],
    }
  })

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
  const autoAdmin = prefs.automationMode === "route-high-confidence-admin"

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
