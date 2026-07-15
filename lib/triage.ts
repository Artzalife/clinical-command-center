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
    label: "Ready to Approve",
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

export type LabResult = {
  name: string
  value: string
  unit: string
  date: string
  priorValue: string
  priorLabel: string
  severity: "critical" | "abnormal" | "normal"
}

/** Short scannable highlight that distills the card for a quick decision. */
export type CardInsight = {
  label?: string
  value: string
  tone?: "critical" | "default"
  priorLabel?: string
  priorValue?: string
}

export type BodySource = "patient" | "patient-summary"

export type ActionIcon =
  | "phone"
  | "flag"
  | "check"
  | "send"
  | "pill"
  | "bell"
  | "check-check"

export type CardAction = {
  id: string
  label: string
  icon: ActionIcon
  variant?: "primary" | "outline"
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
  recommendation: string
  /** Red-stripe label for needs-attention cards (e.g. Critical, Urgent). */
  urgencyLabel?: string
  labResult?: LabResult
  /** Optional top insight; omit when it would not aid a decision. */
  insight?: CardInsight
  /** Patient-originated body under the insight. */
  bodySource?: BodySource
  primaryAction: CardAction
  secondaryAction?: CardAction
  showReply?: boolean
}

export const INITIAL_MESSAGES: TriageMessage[] = [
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
    recommendation: "Critical hyperkalemia. Review before medication change or callback.",
    urgencyLabel: "Critical",
    labResult: {
      name: "Potassium",
      value: "6.1",
      unit: "mmol/L",
      date: "Today · 6:14 AM",
      priorValue: "4.6",
      priorLabel: "2 weeks ago",
      severity: "critical",
    },
    primaryAction: { id: "page-on-call", label: "Page on-call", icon: "phone" },
    secondaryAction: { id: "flag-callback", label: "Flag callback", icon: "flag", variant: "outline" },
    showReply: true,
  },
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
      "Possible cardiac symptoms in a high-risk patient. Escalate for physician review.",
    urgencyLabel: "Urgent",
    insight: {
      value: "Possible cardiac symptoms in a high-risk patient.",
      tone: "critical",
    },
    bodySource: "patient",
    primaryAction: { id: "page-on-call", label: "Page on-call", icon: "phone" },
    secondaryAction: { id: "flag-callback", label: "Flag callback", icon: "flag", variant: "outline" },
    showReply: true,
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
      "Continue controller inhaler, add nighttime dosing guidance, offer visit if not improved in 5 days.",
    insight: {
      label: "Symptom pattern",
      value: "Night cough · ↑ rescue inhaler use",
    },
    bodySource: "patient",
    primaryAction: { id: "approve-send", label: "Approve + Send", icon: "send" },
    secondaryAction: { id: "recategorize", label: "Recategorize", icon: "flag", variant: "outline" },
    showReply: true,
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
    recommendation:
      "Readings within goal — continue current regimen and recheck at next scheduled visit.",
    insight: {
      label: "Home BP",
      value: "~130/82 · within goal",
    },
    bodySource: "patient",
    primaryAction: { id: "approve-send", label: "Approve + Send", icon: "send" },
    secondaryAction: { id: "recategorize", label: "Recategorize", icon: "flag", variant: "outline" },
    showReply: true,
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
      "Approve 90-day refill under standing refill protocol. No dose change indicated.",
    insight: {
      label: "Levothyroxine 75 mcg",
      value: "Protocol OK · last fill 89d",
      priorLabel: "Refills left",
      priorValue: "2",
    },
    bodySource: "patient-summary",
    primaryAction: { id: "send-refill", label: "Send refill", icon: "pill" },
    secondaryAction: { id: "flag-callback", label: "Flag review", icon: "flag", variant: "outline" },
    showReply: true,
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
    recommendation: "Approve 90-day refill under standing refill protocol.",
    insight: {
      label: "Amlodipine 10 mg",
      value: "Protocol OK · adherent",
      priorLabel: "Refills left",
      priorValue: "1",
    },
    bodySource: "patient-summary",
    primaryAction: { id: "send-refill", label: "Send refill", icon: "pill" },
    secondaryAction: { id: "flag-callback", label: "Flag review", icon: "flag", variant: "outline" },
    showReply: true,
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
    recommendation:
      "Routed to records team — no clinical action required. Physician sign-off not needed.",
    bodySource: "patient",
    primaryAction: { id: "acknowledge", label: "Got it", icon: "check" },
    showReply: false,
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
    recommendation: "Routed to scheduling. Informational only for physician.",
    bodySource: "patient-summary",
    primaryAction: { id: "acknowledge", label: "Got it", icon: "check" },
    showReply: false,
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
    recommendation: "Waiting on patient to complete ordered labs. No action until results return.",
    insight: {
      label: "Pending",
      value: "Fasting glucose + A1c",
    },
    bodySource: "patient-summary",
    primaryAction: { id: "nudge", label: "Nudge patient", icon: "bell" },
    secondaryAction: { id: "acknowledge", label: "Dismiss", icon: "check", variant: "outline" },
    showReply: true,
  },
]
