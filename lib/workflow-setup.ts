import {
  AlertTriangle,
  CalendarPlus,
  ClipboardList,
  MessageCircleQuestion,
  Pill,
  Users,
} from "lucide-react"
import {
  BUCKETS,
  CATEGORIES,
  INITIAL_MESSAGES,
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
  | "front-desk"
  | "scheduler"
  | "administrator"

export const CLINICIAN_ROLES: { id: ClinicianRole; label: string }[] = [
  { id: "physician", label: "Physician" },
  { id: "nurse-practitioner", label: "Nurse Practitioner" },
  { id: "physician-assistant", label: "Physician Assistant" },
  { id: "rn", label: "RN" },
  { id: "ma", label: "MA" },
  { id: "front-desk", label: "Front Desk" },
  { id: "scheduler", label: "Scheduler" },
  { id: "administrator", label: "Administrator" },
]

export type MessageTypeId =
  | "medication-refills"
  | "lab-results"
  | "scheduling"
  | "billing"
  | "prior-authorizations"
  | "referral-requests"
  | "new-symptoms"

export type OwnerRole =
  | "Physician"
  | "MA"
  | "RN"
  | "Scheduler"
  | "Billing"
  | "Front Desk"

export const MESSAGE_TYPES: { id: MessageTypeId; label: string }[] = [
  { id: "medication-refills", label: "Medication Refills" },
  { id: "lab-results", label: "Lab Results" },
  { id: "scheduling", label: "Scheduling" },
  { id: "billing", label: "Billing" },
  { id: "prior-authorizations", label: "Prior Authorizations" },
  { id: "referral-requests", label: "Referral Requests" },
  { id: "new-symptoms", label: "New Symptoms" },
]

export const OWNER_OPTIONS: OwnerRole[] = [
  "Physician",
  "MA",
  "RN",
  "Scheduler",
  "Billing",
  "Front Desk",
]

export type AppointmentPolicyId =
  | "new-symptoms"
  | "medication-changes"
  | "multiple-concerns"
  | "response-gt-5-min"
  | "custom"

export type ApprovalMode = "automatic" | "human-in-loop"

export type AppointmentPolicy = {
  id: AppointmentPolicyId
  label: string
  enabled: boolean
  mode: ApprovalMode
}

export type ResponseSla =
  | "24-hours"
  | "48-hours"
  | "3-business-days"
  | "custom"

export type AutomationMode =
  | "recommend-only"
  | "route-high-confidence-admin"
  | "org-approved-auto-routing"

export type WorkflowPrefs = {
  role: ClinicianRole
  ownership: Record<MessageTypeId, OwnerRole>
  appointmentPolicies: AppointmentPolicy[]
  responseSla: ResponseSla
  customSlaHours?: number
  automationMode: AutomationMode
  safetyAcknowledged: boolean
}

export const SETUP_STEPS = [
  "welcome",
  "role",
  "ownership",
  "appointments",
  "response",
  "automation",
  "safety",
] as const

export type SetupStepId = (typeof SETUP_STEPS)[number]

export const SETUP_STEP_LABELS: Record<SetupStepId, string> = {
  welcome: "Welcome",
  role: "Role",
  ownership: "Message ownership",
  appointments: "Appointment policies",
  response: "Response expectations",
  automation: "Automation",
  safety: "Safety",
}

export const PHYSICIAN_DEFAULTS: WorkflowPrefs = {
  role: "physician",
  ownership: {
    "medication-refills": "Physician",
    "lab-results": "Physician",
    scheduling: "Scheduler",
    billing: "Billing",
    "prior-authorizations": "MA",
    "referral-requests": "MA",
    "new-symptoms": "Physician",
  },
  appointmentPolicies: [
    {
      id: "new-symptoms",
      label: "New symptoms",
      enabled: true,
      mode: "human-in-loop",
    },
    {
      id: "medication-changes",
      label: "Medication changes",
      enabled: true,
      mode: "human-in-loop",
    },
    {
      id: "multiple-concerns",
      label: "Multiple concerns",
      enabled: true,
      mode: "human-in-loop",
    },
    {
      id: "response-gt-5-min",
      label: "Estimated response > 5 minutes",
      enabled: true,
      mode: "human-in-loop",
    },
    {
      id: "custom",
      label: "Custom rule",
      enabled: false,
      mode: "human-in-loop",
    },
  ],
  responseSla: "24-hours",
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
}

function isPhysicianOwned(owner: OwnerRole): boolean {
  return owner === "Physician"
}

function staffOwnerLabel(owner: OwnerRole): string {
  return owner
}

export function formatSlaLabel(prefs: WorkflowPrefs): string {
  switch (prefs.responseSla) {
    case "24-hours":
      return "Respond within 24 hours"
    case "48-hours":
      return "Respond within 48 hours"
    case "3-business-days":
      return "Respond within 3 business days"
    case "custom":
      return `Respond within ${prefs.customSlaHours ?? 24} hours`
  }
}

export function formatAutomationLabel(mode: AutomationMode): string {
  switch (mode) {
    case "recommend-only":
      return "Recommend only — clinician approves every action"
    case "route-high-confidence-admin":
      return "High-confidence administrative messages may auto-route"
    case "org-approved-auto-routing":
      return "Organization-approved auto-routing enabled"
  }
}

function slaCountdown(receivedAt: string, prefs: WorkflowPrefs): string {
  const hours =
    prefs.responseSla === "24-hours"
      ? 24
      : prefs.responseSla === "48-hours"
        ? 48
        : prefs.responseSla === "3-business-days"
          ? 72
          : (prefs.customSlaHours ?? 24)

  const minMatch = receivedAt.match(/(\d+)\s*min/)
  const hrMatch = receivedAt.match(/(\d+)\s*hr/)
  const elapsedHours = minMatch
    ? Number(minMatch[1]) / 60
    : hrMatch
      ? Number(hrMatch[1])
      : 1
  const remaining = Math.max(0, hours - elapsedHours)
  if (remaining < 1) return "SLA due soon"
  if (remaining < 24) return `${Math.ceil(remaining)}h left on SLA`
  return `${Math.ceil(remaining / 24)}d left on SLA`
}

export function buildOverviewTaxonomy(prefs: WorkflowPrefs): OverviewTaxonomy {
  const refillOwner = prefs.ownership["medication-refills"]
  const symptomsOwner = prefs.ownership["new-symptoms"]
  const schedulingOwner = prefs.ownership.scheduling
  const billingOwner = prefs.ownership.billing
  const priorAuthOwner = prefs.ownership["prior-authorizations"]

  const visitPolicy = prefs.appointmentPolicies.find((p) => p.id === "new-symptoms")
  const medChangePolicy = prefs.appointmentPolicies.find(
    (p) => p.id === "medication-changes",
  )

  const categories: CategoryConfig[] = CATEGORIES.map((category) => {
    switch (category.id) {
      case "needs-attention":
        return {
          ...category,
          description: "Clinical risk requires physician action now",
        }
      case "needs-review":
        return {
          ...category,
          description: `In-thread review · owned by ${symptomsOwner}`,
        }
      case "refill-requests":
        return {
          ...category,
          label: isPhysicianOwned(refillOwner)
            ? "Refill Requests"
            : `Refills → ${refillOwner}`,
          description: isPhysicianOwned(refillOwner)
            ? "Protocol checked · clinician approves"
            : `Owned by ${refillOwner} per your workflow`,
        }
      case "route-to-visit": {
        const mode = visitPolicy?.mode === "automatic" ? "auto" : "approval"
        return {
          ...category,
          description: visitPolicy?.enabled
            ? `Scheduling recommended (${mode}) when visit policies apply`
            : "Visit recommended when assessment is needed",
        }
      }
      case "needs-clarification":
        return {
          ...category,
          description: "Uncertain — remains uncategorized until clarified",
        }
      case "routed": {
        const owners = [
          schedulingOwner,
          billingOwner,
          priorAuthOwner,
          prefs.ownership["referral-requests"],
        ]
          .filter((o) => !isPhysicianOwned(o))
          .filter((o, i, arr) => arr.indexOf(o) === i)
        return {
          ...category,
          label:
            prefs.automationMode === "recommend-only"
              ? "Recommended care-team routes"
              : "Routed to Care Team",
          description:
            owners.length > 0
              ? `Per ownership: ${owners.join(", ")}`
              : "Administrative handoffs",
        }
      }
      default:
        return category
    }
  })

  const buckets: BucketConfig[] = BUCKETS.map((bucket) => {
    switch (bucket.id) {
      case "clinical-attention":
        return {
          ...bucket,
          description: `Physician clinical queue · SLA: ${formatSlaLabel(prefs).replace("Respond within ", "")}`,
        }
      case "refill-requests":
        return {
          ...bucket,
          label: isPhysicianOwned(refillOwner)
            ? "Refill requests"
            : `Refills (${refillOwner})`,
          description: isPhysicianOwned(refillOwner)
            ? "AI checked, clinician approves"
            : `Routed ownership → ${refillOwner}`,
        }
      case "needs-clarification":
        return {
          ...bucket,
          description: "Guardrail: uncertain messages stay here",
        }
      case "auto-routed": {
        const visitMode =
          visitPolicy?.enabled && visitPolicy.mode === "automatic"
            ? "auto visit recs"
            : "visit recs need approval"
        const medMode =
          medChangePolicy?.enabled && medChangePolicy.mode === "automatic"
            ? "auto med-change recs"
            : "med-change recs need approval"
        return {
          ...bucket,
          label:
            prefs.automationMode === "recommend-only"
              ? "Routing recommendations"
              : "Auto-routed & visit recommendations",
          description: `${visitMode} · ${medMode}`,
        }
      }
      default:
        return bucket
    }
  })

  const guardrails: string[] = [
    ...SAFETY_COMMITMENTS,
    formatAutomationLabel(prefs.automationMode),
    `Clinical decisions are never automated.`,
  ]

  if (medChangePolicy?.enabled) {
    guardrails.push(
      medChangePolicy.mode === "human-in-loop"
        ? "Medication changes require human approval before scheduling."
        : "Medication changes may trigger automatic visit recommendations.",
    )
  }

  return {
    categories,
    buckets,
    guardrails,
    slaLabel: formatSlaLabel(prefs),
    automationLabel: formatAutomationLabel(prefs.automationMode),
  }
}

function getCategoryFromTaxonomy(
  taxonomy: OverviewTaxonomy,
  id: CategoryId,
): CategoryConfig {
  return taxonomy.categories.find((c) => c.id === id) ?? taxonomy.categories[0]
}

/** Message-type tags for demo remapping (not shown in setup UI). */
const MESSAGE_TYPE_BY_ID: Record<string, MessageTypeId | "clinical-urgent" | "clarification"> = {
  "attention-hemoptysis": "clinical-urgent",
  "attention-pediatric-fever": "clinical-urgent",
  "review-buried-request": "medication-refills",
  "review-medication-question": "lab-results",
  "refill-lisinopril": "medication-refills",
  "visit-uti": "new-symptoms",
  "visit-dose-change": "medication-refills",
  "clarification-call-me": "clarification",
  "routed-fmla": "prior-authorizations",
  "routed-reschedule": "scheduling",
}

export function applyPrefsToMessages(
  prefs: WorkflowPrefs,
  taxonomy: OverviewTaxonomy,
  source: TriageMessage[] = INITIAL_MESSAGES,
): TriageMessage[] {
  const autoAdmin =
    prefs.automationMode === "route-high-confidence-admin" ||
    prefs.automationMode === "org-approved-auto-routing"
  const visitPolicy = prefs.appointmentPolicies.find((p) => p.id === "new-symptoms")
  const medChangePolicy = prefs.appointmentPolicies.find(
    (p) => p.id === "medication-changes",
  )

  return source.map((message) => {
    const typeTag = MESSAGE_TYPE_BY_ID[message.id]
    const next: TriageMessage = {
      ...message,
      slaCountdown: slaCountdown(message.receivedAt, prefs),
    }

    if (typeTag === "clarification") {
      next.ownerLabel = "Unassigned"
      next.guardrailNote = "Uncertain messages remain uncategorized"
      next.recommendation =
        "Insufficient detail to route. Guardrail: leave uncategorized until the patient clarifies."
      return next
    }

    if (typeTag === "clinical-urgent" || message.category === "needs-attention") {
      next.ownerLabel = "Physician"
      next.recommendation = `${message.recommendation} Response goal: ${taxonomy.slaLabel.toLowerCase()}.`
      return next
    }

    if (typeTag === "new-symptoms") {
      const owner = prefs.ownership["new-symptoms"]
      next.ownerLabel = owner
      if (visitPolicy?.enabled && message.id === "visit-uti") {
        const modeLabel =
          visitPolicy.mode === "automatic"
            ? "Automatic visit recommendation per your policy"
            : "Visit recommendation awaiting your approval"
        next.category = "route-to-visit"
        next.recommendation = `${modeLabel}. New symptoms owned by ${owner}.`
        if (visitPolicy.mode === "automatic" && autoAdmin && !isPhysicianOwned(owner)) {
          next.category = "routed"
          next.primaryAction = undefined
          next.secondaryAction = undefined
          next.recommendation = `Routed to ${staffOwnerLabel(owner)} with visit scheduling recommendation (${visitPolicy.mode}).`
        }
      }
      return next
    }

    if (typeTag === "medication-refills") {
      const owner = prefs.ownership["medication-refills"]
      next.ownerLabel = owner

      if (message.id === "visit-dose-change") {
        const mode = medChangePolicy?.mode ?? "human-in-loop"
        next.category = "route-to-visit"
        next.recommendation = medChangePolicy?.enabled
          ? `Medication-change policy (${mode}): do not approve dose change in-thread. ${taxonomy.slaLabel}.`
          : message.recommendation
        next.guardrailNote = "Clinical decisions are never automated"
        return next
      }

      if (message.id === "refill-lisinopril") {
        if (!isPhysicianOwned(owner) && autoAdmin) {
          next.category = "routed"
          next.primaryAction = undefined
          next.secondaryAction = undefined
          next.recommendation = `High-confidence maintenance refill routed to ${owner} per automation preference.`
          next.insight = {
            label: "Routed ownership",
            value: `${owner} · protocol met`,
          }
        } else if (!isPhysicianOwned(owner)) {
          next.category = "refill-requests"
          next.recommendation = `Recommend route to ${owner}. Automation is recommend-only — approve to hand off.`
          next.insight = {
            label: `Owned by ${owner}`,
            value: "Protocol met · awaiting handoff approval",
          }
        } else {
          next.category = "refill-requests"
          next.recommendation =
            "Maintenance refill meets protocol; clinician review remains required."
        }
        return next
      }

      if (message.id === "review-buried-request") {
        next.category = "needs-review"
        next.recommendation = `Buried refill + new dizziness. Refills owned by ${owner}; dizziness keeps this in physician review.`
        return next
      }
    }

    if (typeTag === "scheduling" || typeTag === "billing" || typeTag === "prior-authorizations") {
      const owner = prefs.ownership[typeTag]
      next.ownerLabel = owner
      if (autoAdmin) {
        next.category = "routed"
        next.primaryAction = undefined
        next.secondaryAction = undefined
        next.recommendation = `Automatically routed to ${owner}; no clinician action required.`
      } else {
        next.category = "routed"
        next.recommendation = `Recommended route to ${owner}. Recommend-only mode — no automatic handoff.`
      }
      return next
    }

    if (typeTag === "lab-results" || typeTag === "referral-requests") {
      const owner = prefs.ownership[typeTag]
      next.ownerLabel = owner
      if (!isPhysicianOwned(owner) && autoAdmin) {
        next.category = "routed"
        next.primaryAction = undefined
        next.secondaryAction = undefined
        next.recommendation = `Routed to ${owner} per ownership and automation settings.`
      } else if (!isPhysicianOwned(owner)) {
        next.recommendation = `Recommend route to ${owner} per your message ownership.`
      }
      return next
    }

    return next
  })
}

export function getTaxonomyCategory(
  taxonomy: OverviewTaxonomy,
  id: CategoryId,
): CategoryConfig {
  return getCategoryFromTaxonomy(taxonomy, id)
}
