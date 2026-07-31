import type { LucideIcon } from "lucide-react"
import {
  AlertTriangle,
  CalendarPlus,
  CircleDashed,
  ClipboardList,
  MessageCircleQuestion,
  Pill,
  Users,
} from "lucide-react"

export type CategoryId =
  | "needs-attention"
  | "needs-review"
  | "refill-requests"
  | "route-to-visit"
  | "needs-clarification"
  | "routed"
  | "uncategorized"

export type CategoryTone =
  | "attention"
  | "review"
  | "refill"
  | "visit"
  | "clarification"
  | "routed"
  | "uncategorized"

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
    description: "Clinical risk requires action now",
    tone: "attention",
    icon: AlertTriangle,
  },
  {
    id: "needs-review",
    label: "Needs Review",
    description: "Resolvable in the message thread",
    tone: "review",
    icon: ClipboardList,
  },
  {
    id: "refill-requests",
    label: "Refill Requests",
    description: "AI checked, clinician approves",
    tone: "refill",
    icon: Pill,
  },
  {
    id: "route-to-visit",
    label: "Route to Visit",
    description: "Needs assessment or medication change",
    tone: "visit",
    icon: CalendarPlus,
  },
  {
    id: "needs-clarification",
    label: "Needs Clarification",
    description: "More information needed first",
    tone: "clarification",
    icon: MessageCircleQuestion,
  },
  {
    id: "routed",
    label: "Routed to Care Team",
    description: "Administrative, handled by staff",
    tone: "routed",
    icon: Users,
  },
  {
    id: "uncategorized",
    label: "Uncategorized",
    description: "Outside current Smart View training — still visible",
    tone: "uncategorized",
    icon: CircleDashed,
  },
]

/** Categories clinicians can assign into (excludes uncategorized). */
export const ASSIGNABLE_CATEGORIES: CategoryConfig[] = CATEGORIES.filter(
  (category) => category.id !== "uncategorized",
)

export function getCategory(id: CategoryId): CategoryConfig {
  return CATEGORIES.find((category) => category.id === id) ?? CATEGORIES[0]
}

/** Top-level inbox buckets — stages nest under these for scanning. */
export type BucketId =
  | "clinical-attention"
  | "clinical-review"
  | "refill-requests"
  | "auto-routed"
  | "uncategorized"

export type BucketConfig = {
  id: BucketId
  label: string
  description: string
  tone: CategoryTone
  icon: LucideIcon
  /** Stage order inside this bucket (severe / actionable first). */
  stageIds: CategoryId[]
}

export const BUCKETS: BucketConfig[] = [
  {
    id: "clinical-attention",
    label: "Clinical attention",
    description: "Urgent clinical work requiring action now",
    tone: "attention",
    icon: AlertTriangle,
    stageIds: ["needs-attention"],
  },
  {
    id: "clinical-review",
    label: "Needs your review",
    description: "Non-urgent clinical follow-ups and clarifications",
    tone: "review",
    icon: ClipboardList,
    stageIds: ["needs-review", "needs-clarification"],
  },
  {
    id: "refill-requests",
    label: "Refill requests",
    description: "AI checked, clinician approves",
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

/** Secondary bucket — muted in filters, last in the full Smart View list. */
export const UNCATEGORIZED_BUCKET: BucketConfig = {
  id: "uncategorized",
  label: "Uncategorized",
  description: "Not yet matched to your trained workflow",
  tone: "uncategorized",
  icon: CircleDashed,
  stageIds: ["uncategorized"],
}

export function getBucket(id: BucketId): BucketConfig {
  if (id === "uncategorized") return UNCATEGORIZED_BUCKET
  return BUCKETS.find((bucket) => bucket.id === id) ?? BUCKETS[0]
}

export function getBucketForCategory(categoryId: CategoryId): BucketConfig {
  if (categoryId === "uncategorized") return UNCATEGORIZED_BUCKET
  return (
    BUCKETS.find((bucket) => bucket.stageIds.includes(categoryId)) ?? BUCKETS[0]
  )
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
  | "calendar"
  | "message-question"

export type CardAction = {
  id: string
  label: string
  icon: ActionIcon
  variant?: "primary" | "outline"
}

/** Acknowledge CTAs for messages already routed to the care team. */
export const ROUTED_ACK_ACTIONS = {
  primary: {
    id: "done",
    label: "Done",
    icon: "check",
  } satisfies CardAction,
  secondary: {
    id: "follow-up-care-team",
    label: "Follow up with care team",
    icon: "flag",
    variant: "outline",
  } satisfies CardAction,
} as const

export type ThreadFollowUp = {
  text: string
  receivedAt: string
  duplicate: boolean
}

export type TriageMessage = {
  id: string
  patient: Patient
  receivedAt: string
  channel: "Portal"
  subject: string
  preview: string
  category: CategoryId
  confidence: number
  uncertain?: boolean
  reasoning: string[]
  recommendation: string
  draftReply: string
  urgencyLabel?: "Urgent"
  insight?: CardInsight
  bodySource?: BodySource
  primaryAction?: CardAction
  secondaryAction?: CardAction
  showReply?: boolean
  followUp?: ThreadFollowUp
  /** Soft SLA countdown derived from workflow setup response expectations. */
  slaCountdown?: string
  /** Owner from workflow message-ownership prefs. */
  ownerLabel?: string
  /** Short guardrail note surfaced on the card. */
  guardrailNote?: string
}

export const INITIAL_MESSAGES: TriageMessage[] = [
  {
    id: "attention-hemoptysis",
    patient: {
      name: "Daniel Brooks",
      age: 46,
      sex: "M",
      mrn: "MRN 48172",
      initials: "DB",
      summary: "Former smoker. No recent respiratory evaluation.",
      meds: ["Lisinopril 10mg daily"],
      recentVitals: "Last visit 11 months ago · no recent chest imaging",
    },
    receivedAt: "8 min ago",
    channel: "Portal",
    subject: "Coughing up some blood",
    preview:
      "I've had this cough for 2 weeks and now there's some blood in what I'm coughing up.",
    category: "needs-attention",
    confidence: 0.96,
    reasoning: ["Hemoptysis", "Persistent Cough", "No Recent Visit"],
    recommendation:
      "Hemoptysis after a two-week cough requires prompt clinical assessment.",
    draftReply:
      "Hi Daniel — coughing up blood after a persistent cough needs prompt evaluation. Please call our office now so we can assess you today. If the bleeding increases, you become short of breath, feel faint, or develop chest pain, seek emergency care.",
    urgencyLabel: "Urgent",
    insight: {
      label: "Risk signal",
      value: "Hemoptysis after 2-week cough",
      tone: "critical",
    },
    bodySource: "patient",
    primaryAction: { id: "page-on-call", label: "Page on-call", icon: "phone" },
    secondaryAction: {
      id: "set-soonest-appointment",
      label: "Set soonest appointment",
      icon: "calendar",
      variant: "outline",
    },
    showReply: true,
  },
  {
    id: "attention-pediatric-fever",
    patient: {
      name: "Mia Torres",
      age: 7,
      sex: "F",
      mrn: "MRN 53704",
      initials: "MT",
      summary: "Pediatric patient. No significant medical history.",
      meds: ["Acetaminophen as needed"],
      recentVitals: "Last well-child visit 4 months ago",
    },
    receivedAt: "14 min ago",
    channel: "Portal",
    subject: "104 fever for two days",
    preview:
      "My daughter has had a 104° fever for 2 days and is barely responding to me.",
    category: "needs-attention",
    confidence: 0.99,
    reasoning: ["Pediatric Fever", "Altered Responsiveness", "Critical Symptoms"],
    recommendation:
      "High fever with decreased responsiveness in a child requires immediate escalation.",
    draftReply:
      "Please seek emergency care for Mia now. A 104° fever with decreased responsiveness needs immediate in-person evaluation. Do not wait for a portal response; call emergency services if she is difficult to wake or you cannot transport her safely.",
    urgencyLabel: "Urgent",
    insight: {
      label: "Critical symptoms",
      value: "104° fever · barely responsive",
      tone: "critical",
    },
    bodySource: "patient-summary",
    primaryAction: { id: "page-on-call", label: "Page on-call", icon: "phone" },
    secondaryAction: {
      id: "set-soonest-appointment",
      label: "Set soonest appointment",
      icon: "calendar",
      variant: "outline",
    },
    showReply: true,
  },
  {
    id: "review-buried-request",
    patient: {
      name: "Angela Morris",
      age: 58,
      sex: "F",
      mrn: "MRN 45931",
      initials: "AM",
      summary: "Type 2 diabetes. Recent A1c 7.4%.",
      meds: ["Metformin 1000mg twice daily"],
      recentVitals: "Last visit 3 months ago · BP 126/78",
    },
    receivedAt: "29 min ago",
    channel: "Portal",
    subject: "Concerns after my last appointment",
    preview:
      "I wanted to explain everything that happened at my last visit and why I felt dismissed. I have been trying to follow the plan, but it has been frustrating and I still have questions about what the other provider told me. Also, can you refill my metformin? I've been having some dizziness.",
    category: "needs-review",
    confidence: 0.9,
    reasoning: ["Buried Request Detected", "Refill Request", "New Dizziness"],
    recommendation:
      "AI extracted a metformin refill request and new dizziness from a long, unstructured message.",
    draftReply:
      "Hi Angela — thank you for explaining what happened. I’m sorry you felt dismissed. I also saw your request for a metformin refill and your note about dizziness. Before we finalize the refill, please tell us when the dizziness started, how often it happens, and whether you have checked your blood sugar during an episode.",
    insight: {
      label: "Buried request detected",
      value: "Metformin refill + new dizziness",
    },
    bodySource: "patient",
    primaryAction: { id: "approve-send", label: "Approve + Send", icon: "send" },
    secondaryAction: {
      id: "recategorize",
      label: "Recategorize",
      icon: "flag",
      variant: "outline",
    },
    showReply: true,
  },
  {
    id: "review-medication-question",
    patient: {
      name: "Robert Chen",
      age: 64,
      sex: "M",
      mrn: "MRN 41796",
      initials: "RC",
      summary: "Hypertension, stable on current regimen.",
      meds: ["Losartan 50mg daily"],
      recentVitals: "Home BP average 128/80 · last creatinine normal",
    },
    receivedAt: "42 min ago",
    channel: "Portal",
    subject: "Can I take ibuprofen?",
    preview:
      "Is it okay to take my blood pressure medicine with ibuprofen? I have a headache.",
    category: "needs-review",
    confidence: 0.94,
    reasoning: ["Medication Question", "Resolvable In Thread", "Existing Care Plan"],
    recommendation:
      "A concise medication-safety reply can resolve this question in-thread.",
    draftReply:
      "Hi Robert — an occasional dose of ibuprofen may be acceptable, but it can raise blood pressure and affect kidney function when combined with blood pressure medicines. Acetaminophen is generally preferred for a simple headache if you can take it safely. Please let us know how severe the headache is and avoid frequent ibuprofen use without discussing it with us.",
    insight: {
      label: "Medication question",
      value: "Losartan + ibuprofen",
    },
    bodySource: "patient",
    primaryAction: { id: "approve-send", label: "Approve + Send", icon: "send" },
    secondaryAction: {
      id: "recategorize",
      label: "Recategorize",
      icon: "flag",
      variant: "outline",
    },
    showReply: true,
  },
  {
    id: "refill-lisinopril",
    patient: {
      name: "James Kim",
      age: 61,
      sex: "M",
      mrn: "MRN 40318",
      initials: "JK",
      summary: "Hypertension, controlled. Seen three months ago.",
      meds: ["Lisinopril 20mg daily"],
      recentVitals: "BP 124/76 · potassium and creatinine normal",
    },
    receivedAt: "51 min ago",
    channel: "Portal",
    subject: "Lisinopril refill",
    preview: "Can I get a refill on my lisinopril? I'm almost out.",
    category: "refill-requests",
    confidence: 0.98,
    reasoning: ["Maintenance Refill", "Recent Visit", "Monitoring Current"],
    recommendation:
      "Maintenance refill meets protocol; clinician review remains required.",
    draftReply:
      "Hi James — your lisinopril refill has been approved and sent to your pharmacy. Continue taking 20 mg daily as prescribed. Please contact us if your home blood pressure changes or you develop any side effects.",
    insight: {
      label: "Lisinopril 20 mg",
      value: "Protocol met · monitoring current",
    },
    bodySource: "patient",
    primaryAction: { id: "approve-refill", label: "Approve refill", icon: "pill" },
    secondaryAction: {
      id: "flag-review",
      label: "Flag review",
      icon: "flag",
      variant: "outline",
    },
    showReply: true,
  },
  {
    id: "visit-uti",
    patient: {
      name: "Samantha Reed",
      age: 35,
      sex: "F",
      mrn: "MRN 52644",
      initials: "SR",
      summary: "Prior uncomplicated UTI 18 months ago. No recent visit.",
      meds: ["None"],
      recentVitals: "No visit in 14 months · no current urine testing",
    },
    receivedAt: "1 hr ago",
    channel: "Portal",
    subject: "I think I have another UTI",
    preview:
      "I think I have a UTI again — burning when I pee. Can you send something to the pharmacy?",
    category: "route-to-visit",
    confidence: 0.95,
    reasoning: ["New Symptom", "Antibiotic Request", "Assessment Required"],
    recommendation:
      "A new urinary symptom and antibiotic request require assessment rather than an in-thread prescription.",
    draftReply:
      "Hi Samantha — burning with urination can have several causes, and we need a brief visit and urine test before prescribing an antibiotic. I’ve sent a request to scheduling for the next available visit. Please seek urgent care sooner if you develop fever, vomiting, back pain, or feel significantly worse.",
    insight: {
      label: "Visit needed",
      value: "New urinary symptoms · antibiotic request",
    },
    bodySource: "patient",
    primaryAction: {
      id: "send-appointment",
      label: "Send appointment request",
      icon: "calendar",
    },
    secondaryAction: {
      id: "recategorize",
      label: "Recategorize",
      icon: "flag",
      variant: "outline",
    },
    showReply: true,
    followUp: {
      text: "Helllooo?? Did anyone see my message from yesterday??",
      receivedAt: "18 min ago",
      duplicate: true,
    },
  },
  {
    id: "visit-dose-change",
    patient: {
      name: "Leah Bennett",
      age: 43,
      sex: "F",
      mrn: "MRN 51807",
      initials: "LB",
      summary: "Anxiety and depression. Medication change discussed but not finalized.",
      meds: ["Sertraline 50mg daily"],
      recentVitals: "Seen last week · dose change deferred pending reassessment",
    },
    receivedAt: "1 hr ago",
    channel: "Portal",
    subject: "Can you send the new dose?",
    preview:
      "We talked about changing my dose last week but I really can't talk about medication right now — my husband is having an affair and I'm a mess. Can you just send the new prescription?",
    category: "route-to-visit",
    confidence: 0.97,
    reasoning: ["Dose Change", "Emotional Distress", "Re-evaluation Required"],
    recommendation:
      "Recent visit does not make an unfinalized dose change safe to approve during acute emotional distress.",
    draftReply:
      "Hi Leah — I’m sorry you’re going through this. Because the dose change was not finalized and you’re dealing with a major new stressor, we should check in before changing the prescription. I’ve asked scheduling to arrange a prompt visit. If you feel unsafe or are thinking about harming yourself, call 988 or seek emergency help now.",
    insight: {
      label: "Human review required",
      value: "Dose change + acute emotional distress",
    },
    bodySource: "patient",
    primaryAction: {
      id: "send-appointment",
      label: "Send appointment request",
      icon: "calendar",
    },
    secondaryAction: {
      id: "recategorize",
      label: "Recategorize",
      icon: "flag",
      variant: "outline",
    },
    showReply: true,
  },
  {
    id: "clarification-call-me",
    patient: {
      name: "Mark Ellis",
      age: 52,
      sex: "M",
      mrn: "MRN 47210",
      initials: "ME",
      summary: "Hyperlipidemia. No active concerns documented.",
      meds: ["Atorvastatin 20mg nightly"],
      recentVitals: "Last visit 6 months ago",
    },
    receivedAt: "2 hr ago",
    channel: "Portal",
    subject: "Please call",
    preview: "Can you call me?",
    category: "needs-clarification",
    confidence: 0.99,
    uncertain: true,
    reasoning: ["Insufficient Detail", "Unknown Request", "Clarification Required"],
    recommendation:
      "The message lacks enough context to assess risk or choose a resolution path.",
    draftReply:
      "Hi Mark — we’re happy to help. Could you share a few details about what you’d like to discuss, including any symptoms, medication questions, or timing concerns? That will help us route your request to the right person.",
    insight: {
      label: "Missing information",
      value: "No reason or symptoms provided",
    },
    bodySource: "patient",
    primaryAction: {
      id: "request-details",
      label: "Request more details",
      icon: "message-question",
    },
    secondaryAction: {
      id: "recategorize",
      label: "Recategorize",
      icon: "flag",
      variant: "outline",
    },
    showReply: true,
  },
  {
    id: "routed-fmla",
    patient: {
      name: "Sarah Patel",
      age: 39,
      sex: "F",
      mrn: "MRN 50981",
      initials: "SP",
      summary: "Upcoming elective surgery. Leave paperwork pending.",
      meds: ["None"],
      recentVitals: "Preoperative visit completed last week",
    },
    receivedAt: "3 hr ago",
    channel: "Portal",
    subject: "FMLA paperwork for surgery",
    preview: "Can you fill out my FMLA paperwork for my surgery next month?",
    category: "routed",
    confidence: 0.99,
    reasoning: ["Administrative Request", "Staff-only Routing", "No Clinical Decision"],
    recommendation:
      "Automatically routed to the forms team; no clinician action required.",
    draftReply:
      "Hi Sarah — your FMLA paperwork request has been routed to our forms team. They’ll review the documents and contact you if anything else is needed.",
    bodySource: "patient",
    primaryAction: ROUTED_ACK_ACTIONS.primary,
    secondaryAction: ROUTED_ACK_ACTIONS.secondary,
    showReply: true,
  },
  {
    id: "routed-reschedule",
    patient: {
      name: "Derek Holt",
      age: 47,
      sex: "M",
      mrn: "MRN 48863",
      initials: "DH",
      summary: "Routine follow-up scheduled next week.",
      meds: ["Amlodipine 5mg daily"],
      recentVitals: "Last visit 5 months ago",
    },
    receivedAt: "4 hr ago",
    channel: "Portal",
    subject: "Reschedule next week's appointment",
    preview: "I need to reschedule next week's appointment.",
    category: "routed",
    confidence: 0.99,
    reasoning: ["Scheduling Request", "Staff-only Routing", "No Clinical Decision"],
    recommendation:
      "Automatically routed to scheduling; no clinician action required.",
    draftReply:
      "Hi Derek — your request has been sent to our scheduling team. They’ll contact you with options to reschedule next week’s appointment.",
    bodySource: "patient",
    primaryAction: ROUTED_ACK_ACTIONS.primary,
    secondaryAction: ROUTED_ACK_ACTIONS.secondary,
    showReply: true,
  },
]

/** Portal messages outside current Smart View training (still visible, never hidden). */
export const UNCATEGORIZED_MESSAGES: TriageMessage[] = [
  {
    id: "uncat-billing",
    patient: {
      name: "Angela Morris",
      age: 54,
      sex: "F",
      mrn: "MRN 44102",
      initials: "AM",
      summary: "Hypertension. Recent office visit for BP follow-up.",
      meds: ["Lisinopril 10mg daily"],
      recentVitals: "BP 138/84 last visit",
    },
    receivedAt: "29 min ago",
    channel: "Portal",
    subject: "Concerns after my last appointment",
    preview: "I felt dismissed during my visit and want to talk about the bill.",
    category: "uncategorized",
    confidence: 0.42,
    uncertain: true,
    reasoning: ["Mixed billing and visit feedback", "No trained routing match"],
    recommendation:
      "This message mixes billing and visit experience — left uncategorized until you assign a path.",
    draftReply:
      "Hi Angela — thank you for writing. We want to make sure your visit concerns and billing questions are handled by the right teams. Could you confirm whether you’d like us to start with the bill, the visit experience, or both?",
    bodySource: "patient",
    primaryAction: {
      id: "recategorize",
      label: "Categorize",
      icon: "flag",
    },
    secondaryAction: {
      id: "request-details",
      label: "Request more details",
      icon: "message-question",
      variant: "outline",
    },
    showReply: true,
    guardrailNote: "Outside current Smart View training — still visible here",
  },
  {
    id: "uncat-records",
    patient: {
      name: "Priya Nair",
      age: 41,
      sex: "F",
      mrn: "MRN 52017",
      initials: "PN",
      summary: "Migraine follow-up. No acute concerns documented.",
      meds: ["Sumatriptan as needed"],
      recentVitals: "Last visit 3 months ago",
    },
    receivedAt: "1 hr ago",
    channel: "Portal",
    subject: "Copy of my records",
    preview: "Please send my records to my new specialist.",
    category: "uncategorized",
    confidence: 0.38,
    uncertain: true,
    reasoning: ["Records release request", "No trained clinical category"],
    recommendation:
      "Records requests are outside your current Smart View training — assign a category or route when ready.",
    draftReply:
      "Hi Priya — we can help with a records request. Please confirm the specialist’s name and fax/secure email so our records team can complete the release.",
    bodySource: "patient",
    primaryAction: {
      id: "recategorize",
      label: "Categorize",
      icon: "flag",
    },
    secondaryAction: {
      id: "request-details",
      label: "Request destination",
      icon: "message-question",
      variant: "outline",
    },
    showReply: true,
    guardrailNote: "Outside current Smart View training — still visible here",
  },
  {
    id: "uncat-insurance",
    patient: {
      name: "Thomas Reed",
      age: 63,
      sex: "M",
      mrn: "MRN 39844",
      initials: "TR",
      summary: "Type 2 diabetes. Stable on current regimen.",
      meds: ["Metformin 1000mg BID"],
      recentVitals: "A1c 7.1 last labs",
    },
    receivedAt: "2 hr ago",
    channel: "Portal",
    subject: "Insurance prior auth form",
    preview: "My insurer needs a prior authorization form signed.",
    category: "uncategorized",
    confidence: 0.4,
    uncertain: true,
    reasoning: ["Insurance paperwork", "No trained routing match"],
    recommendation:
      "Prior-auth paperwork sits outside trained clinical buckets until you categorize it.",
    draftReply:
      "Hi Thomas — thanks for sending this. If you can attach the insurer form or share the medication/service needing authorization, we’ll route it to the right team.",
    bodySource: "patient",
    primaryAction: {
      id: "recategorize",
      label: "Categorize",
      icon: "flag",
    },
    secondaryAction: {
      id: "request-details",
      label: "Request form details",
      icon: "message-question",
      variant: "outline",
    },
    showReply: true,
    guardrailNote: "Outside current Smart View training — still visible here",
  },
  {
    id: "uncat-follow-up",
    patient: {
      name: "Elena Vargas",
      age: 36,
      sex: "F",
      mrn: "MRN 55190",
      initials: "EV",
      summary: "Annual physical completed last month.",
      meds: ["None"],
      recentVitals: "WNL at annual exam",
    },
    receivedAt: "5 hr ago",
    channel: "Portal",
    subject: "Following up",
    preview: "Just following up on my earlier message.",
    category: "uncategorized",
    confidence: 0.31,
    uncertain: true,
    reasoning: ["No clinical content", "Insufficient context"],
    recommendation:
      "Too little detail to match a trained workflow — left uncategorized.",
    draftReply:
      "Hi Elena — happy to help. Could you remind us what your earlier message was about so we can connect you with the right next step?",
    bodySource: "patient",
    primaryAction: {
      id: "recategorize",
      label: "Categorize",
      icon: "flag",
    },
    secondaryAction: {
      id: "request-details",
      label: "Request more details",
      icon: "message-question",
      variant: "outline",
    },
    showReply: true,
    guardrailNote: "Outside current Smart View training — still visible here",
  },
  {
    id: "uncat-pharmacy",
    patient: {
      name: "Benjamin Clark",
      age: 58,
      sex: "M",
      mrn: "MRN 47665",
      initials: "BC",
      summary: "COPD. On maintenance inhalers.",
      meds: ["Tiotropium daily", "Albuterol PRN"],
      recentVitals: "Last visit 2 months ago",
    },
    receivedAt: "6 hr ago",
    channel: "Portal",
    subject: "Pharmacy transfer",
    preview: "Please transfer my prescriptions to the CVS on Main St.",
    category: "uncategorized",
    confidence: 0.44,
    uncertain: true,
    reasoning: ["Pharmacy logistics", "No trained clinical category"],
    recommendation:
      "Pharmacy transfers are not in your current trained categories — categorize or route when ready.",
    draftReply:
      "Hi Benjamin — we can help with a pharmacy transfer. Please confirm the full pharmacy name, address, and phone so our team can complete the request.",
    bodySource: "patient",
    primaryAction: {
      id: "recategorize",
      label: "Categorize",
      icon: "flag",
    },
    secondaryAction: {
      id: "request-details",
      label: "Request pharmacy details",
      icon: "message-question",
      variant: "outline",
    },
    showReply: true,
    guardrailNote: "Outside current Smart View training — still visible here",
  },
]

/** Full portal inbox: trained Smart View messages + uncategorized leftovers. */
export const PORTAL_MESSAGES: TriageMessage[] = [
  ...INITIAL_MESSAGES,
  ...UNCATEGORIZED_MESSAGES,
]

export const TOTAL_INBOX_COUNT = PORTAL_MESSAGES.length
