import type { LucideIcon } from "lucide-react"
import {
  AlertTriangle,
  ClipboardList,
  CheckCircle2,
  Users,
  Clock,
} from "lucide-react"

export type CategoryId =
  | "needs-attention"
  | "needs-review"
  | "ready-to-approve"
  | "routed"
  | "waiting"

export type CategoryTone = "attention" | "review" | "approve" | "routed" | "waiting"

export type CategoryConfig = {
  id: CategoryId
  label: string
  description: string
  tone: CategoryTone
  icon: LucideIcon
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: "needs-attention",
    label: "Needs Attention",
    description: "Requires a clinical decision now",
    tone: "attention",
    icon: AlertTriangle,
  },
  {
    id: "needs-review",
    label: "Needs Review",
    description: "AI drafted, awaiting your read",
    tone: "review",
    icon: ClipboardList,
  },
  {
    id: "ready-to-approve",
    label: "Refill Requests",
    description: "High-confidence recommendations",
    tone: "approve",
    icon: CheckCircle2,
  },
  {
    id: "routed",
    label: "Routed to Care Team",
    description: "Handled by staff, informational",
    tone: "routed",
    icon: Users,
  },
  {
    id: "waiting",
    label: "Waiting on Patient",
    description: "Pending a patient response",
    tone: "waiting",
    icon: Clock,
  },
]

export function getCategory(id: CategoryId): CategoryConfig {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]
}

export type PrimaryActionKind = "reply" | "approve" | "info"

export type PrimaryAction = {
  label: string
  kind: PrimaryActionKind
}

/**
 * The primary call-to-action adapts to the category. "Approve" is only
 * appropriate where a concrete recommendation exists; anything needing
 * attention leads with a reply since the action can be many things.
 */
export function getPrimaryAction(id: CategoryId): PrimaryAction {
  switch (id) {
    case "needs-attention":
      return { label: "Reply", kind: "reply" }
    case "needs-review":
      return { label: "Send reply", kind: "reply" }
    case "ready-to-approve":
      return { label: "Approve & send", kind: "approve" }
    case "routed":
      return { label: "Acknowledge", kind: "info" }
    case "waiting":
      return { label: "View only", kind: "info" }
  }
}

export type Patient = {
  name: string
  age: number
  sex: "F" | "M"
  mrn: string
  initials: string
  summary: string
  meds: string[]
  recentVitals: string
}

export type SeverityLevel = "critical" | "urgent" | "routine"

export type StatDisplay = {
  label: string
  value: string
  isAbnormal: boolean
  priorValue?: string
  priorLabel?: string
}

export type TriageMessage = {
  id: string
  patient: Patient
  receivedAt: string
  channel: "Portal" | "Phone" | "Pharmacy" | "Lab"
  subject: string
  preview: string
  category: CategoryId
  confidence: number
  uncertain?: boolean
  reasoning: string[]
  /** Short explanation shown behind the reason disclosure. No AI phrasing. */
  recommendation: string
  /** Pre-drafted reply that prefills the composer, where one exists. */
  suggestedReply?: string
  /** Severity ranking within category: critical (worst), urgent, routine (least urgent) */
  severity: SeverityLevel
  /** Timestamp in milliseconds for age-based sorting */
  timestamp: number
  /** Single-sentence summary of the clinical issue */
  summary?: string
  /** Primary stat to display (lab value, vital sign, etc.) */
  stat?: StatDisplay
  /** Concise AI prediction of what the doctor should do (e.g., "Hold ACE inhibitor, check EKG") */
  recommendedAction?: string
}

/**
 * Get minutes since a message was received. Used for time-based escalation.
 */
export function getMessageAgeMins(msg: TriageMessage): number {
  return Math.floor((Date.now() - msg.timestamp) / 60000)
}

/**
 * Sort messages by severity (critical > urgent > routine), then by age (oldest first).
 */
export function sortMessagesBySeverity(messages: TriageMessage[]): TriageMessage[] {
  const severityOrder: Record<SeverityLevel, number> = {
    critical: 0,
    urgent: 1,
    routine: 2,
  }
  return [...messages].sort((a, b) => {
    const severityDiff = severityOrder[a.severity] - severityOrder[b.severity]
    if (severityDiff !== 0) return severityDiff
    return a.timestamp - b.timestamp
  })
}

export const INITIAL_MESSAGES: TriageMessage[] = [
  {
    id: "m1",
    patient: {
      name: "Eleanor Vance",
      age: 68,
      sex: "F",
      mrn: "MRN 48213",
      initials: "EV",
      summary: "Type 2 diabetes, hypertension. Last A1c 7.9%.",
      meds: ["Metformin 1000mg BID", "Lisinopril 20mg daily"],
      recentVitals: "BP 148/92 · HR 78 · last visit 6 wks ago",
    },
    receivedAt: "7 min ago",
    channel: "Portal",
    subject: "Chest tightness since this morning",
    preview:
      "I've had a heavy feeling in my chest since I woke up and it gets worse when I walk to the mailbox. A little short of breath too.",
    category: "needs-attention",
    confidence: 0.42,
    uncertain: true,
    reasoning: ["New Symptom", "Symptom Progression", "Chart Review Required"],
    recommendation:
      "Possible cardiac symptoms in a high-risk patient. Chart review recommended before responding.",
    severity: "critical",
    timestamp: Date.now() - 7 * 60000,
    summary: "New chest tightness and dyspnea in diabetic, hypertensive patient; rule out ACS.",
    recommendedAction: "Get EKG, troponin. Evaluate for ACS.",
  },
  {
    id: "m2",
    patient: {
      name: "Marcus Bell",
      age: 54,
      sex: "M",
      mrn: "MRN 39907",
      initials: "MB",
      summary: "Hyperlipidemia. Stable on statin therapy.",
      meds: ["Atorvastatin 40mg daily"],
      recentVitals: "BP 128/80 · last lipid panel 3 days ago",
    },
    receivedAt: "22 min ago",
    channel: "Lab",
    subject: "New lab results available",
    preview:
      "Potassium returned at 6.1 mmol/L on this morning's basic metabolic panel. Prior value 4.6 two weeks ago.",
    category: "needs-attention",
    confidence: 0.61,
    reasoning: ["Critical Lab", "Medication Change", "Chart Review Required"],
    recommendation:
      "Critical hyperkalemia (K+ 6.1, up from 4.6). Review before any medication change or callback.",
    severity: "urgent",
    timestamp: Date.now() - 22 * 60000,
    summary: "Potassium critically elevated; hold ACE inhibitor, consider emergent treatment.",
    stat: {
      label: "Potassium",
      value: "6.1 mmol/L",
      isAbnormal: true,
      priorValue: "4.6",
      priorLabel: "2 wks ago",
    },
    recommendedAction: "Hold ACE inhibitor. Check EKG for peaked T waves. Consider calcium gluconate or insulin/glucose.",
  },
  {
    id: "m3",
    patient: {
      name: "Priya Nair",
      age: 41,
      sex: "F",
      mrn: "MRN 51120",
      initials: "PN",
      summary: "Asthma, well controlled. Seasonal allergies.",
      meds: ["Albuterol PRN", "Fluticasone inhaler"],
      recentVitals: "Last visit 4 months ago · no acute issues",
    },
    receivedAt: "34 min ago",
    channel: "Portal",
    subject: "Cough lingering after a cold",
    preview:
      "My cold is mostly gone but I still have a dry cough at night for about a week. Using my rescue inhaler a bit more than usual.",
    category: "needs-review",
    confidence: 0.74,
    reasoning: ["Symptom Progression", "Existing Care Plan"],
    recommendation:
      "Post-viral cough with increased rescue inhaler use; controller therapy already in place.",
    suggestedReply:
      "Keep using your controller inhaler and add a dose at night. If the cough isn't better in 5 days, let's set up a visit.",
    severity: "routine",
    timestamp: Date.now() - 34 * 60000,
  },
  {
    id: "m4",
    patient: {
      name: "Dennis Okoye",
      age: 60,
      sex: "M",
      mrn: "MRN 44781",
      initials: "DO",
      summary: "Hypertension. Adherent, stable readings at home.",
      meds: ["Amlodipine 5mg daily"],
      recentVitals: "Home BP avg 126/78 · last visit 2 months ago",
    },
    receivedAt: "48 min ago",
    channel: "Portal",
    subject: "Question about home BP readings",
    preview:
      "My morning readings have been around 130/82. Is that okay or should I be worried? Everything else feels normal.",
    category: "needs-review",
    confidence: 0.81,
    reasoning: ["Existing Care Plan", "Administrative Request"],
    recommendation: "Home readings within goal range; no regimen change indicated.",
    suggestedReply:
      "Your readings look good and are within your goal range. Keep your current routine and we'll recheck at your next visit.",
    severity: "routine",
    timestamp: Date.now() - 48 * 60000,
  },
  {
    id: "m5",
    patient: {
      name: "Sofia Ramirez",
      age: 36,
      sex: "F",
      mrn: "MRN 50233",
      initials: "SR",
      summary: "Hypothyroidism. Stable, annual monitoring.",
      meds: ["Levothyroxine 75mcg daily"],
      recentVitals: "TSH normal 2 months ago",
    },
    receivedAt: "1 hr ago",
    channel: "Pharmacy",
    subject: "Levothyroxine refill request",
    preview:
      "Pharmacy refill request for levothyroxine 75mcg. Patient has 2 refills remaining, last fill 89 days ago.",
    category: "ready-to-approve",
    confidence: 0.96,
    reasoning: ["Prescription Refill", "Standing Protocol", "Existing Care Plan"],
    recommendation:
      "Refill aligns with standing protocol; 2 refills remaining, last fill 89 days ago.",
    suggestedReply:
      "Your levothyroxine refill is approved for 90 days. No changes to your dose — keep taking it as usual.",
    severity: "routine",
    timestamp: Date.now() - 60 * 60000,
  },
  {
    id: "m6",
    patient: {
      name: "Walter Kim",
      age: 72,
      sex: "M",
      mrn: "MRN 41055",
      initials: "WK",
      summary: "Osteoarthritis, hypertension. Stable.",
      meds: ["Amlodipine 10mg", "Acetaminophen PRN"],
      recentVitals: "Last visit 5 weeks ago",
    },
    receivedAt: "1 hr ago",
    channel: "Pharmacy",
    subject: "Amlodipine refill request",
    preview:
      "Refill request for amlodipine 10mg. Patient adherent, 1 refill remaining, aligns with standing protocol window.",
    category: "ready-to-approve",
    confidence: 0.94,
    reasoning: ["Prescription Refill", "Standing Protocol"],
    recommendation: "Refill aligns with standing protocol; adherent patient, 1 refill remaining.",
    suggestedReply: "Your amlodipine refill is approved for 90 days.",
    severity: "routine",
    timestamp: Date.now() - 62 * 60000,
  },
  {
    id: "m7",
    patient: {
      name: "Grace Liu",
      age: 29,
      sex: "F",
      mrn: "MRN 52901",
      initials: "GL",
      summary: "Healthy. Routine care only.",
      meds: ["None"],
      recentVitals: "Last visit 8 months ago",
    },
    receivedAt: "2 hr ago",
    channel: "Portal",
    subject: "Need a copy of my vaccination records",
    preview:
      "Could someone send me my immunization records? I need them for a new employer by next week.",
    category: "routed",
    confidence: 0.92,
    reasoning: ["Administrative Request", "Standing Protocol"],
    recommendation: "Records request; no clinical action required, no sign-off needed.",
    severity: "routine",
    timestamp: Date.now() - 120 * 60000,
  },
  {
    id: "m8",
    patient: {
      name: "Hassan Ali",
      age: 47,
      sex: "M",
      mrn: "MRN 47320",
      initials: "HA",
      summary: "Lower back strain, improving.",
      meds: ["Ibuprofen PRN", "PT program"],
      recentVitals: "Seen 3 weeks ago",
    },
    receivedAt: "3 hr ago",
    channel: "Phone",
    subject: "Wants to schedule a follow-up",
    preview:
      "Patient called to book a follow-up for their back. Front desk needs available slots for next week.",
    category: "routed",
    confidence: 0.9,
    reasoning: ["Scheduling Request", "Administrative Request"],
    recommendation: "Scheduling request handled by staff; informational only.",
    severity: "routine",
    timestamp: Date.now() - 180 * 60000,
  },
  {
    id: "m9",
    patient: {
      name: "Beatrice Fox",
      age: 58,
      sex: "F",
      mrn: "MRN 45688",
      initials: "BF",
      summary: "Prediabetes. Awaiting fasting labs.",
      meds: ["None"],
      recentVitals: "Labs ordered, not yet drawn",
    },
    receivedAt: "5 hr ago",
    channel: "Portal",
    subject: "Fasting labs pending",
    preview:
      "Reply sent asking patient to complete fasting glucose and A1c before we adjust the care plan. Awaiting completion.",
    category: "waiting",
    confidence: 0.88,
    reasoning: ["Chart Review Required", "Existing Care Plan"],
    recommendation: "Ordered labs not yet completed; no action until results return.",
    severity: "routine",
    timestamp: Date.now() - 300 * 60000,
  },
]
