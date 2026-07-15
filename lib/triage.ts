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
  /** MVP: all inbox messages originate from the patient portal. */
  channel: "Portal"
  subject: string
  preview: string
  category: CategoryId
  confidence: number
  uncertain?: boolean
  reasoning: string[]
  recommendation: string
  /** AI-written patient reply starter — physician must review before send. */
  draftReply: string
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
  // ── Needs Attention ──────────────────────────────────────────────
  {
    id: "m2",
    patient: {
      name: "Marcus Bell",
      age: 54,
      sex: "M",
      mrn: "MRN 39907",
      initials: "MB",
      summary: "Hypertension and hyperlipidemia. Usually well controlled at home.",
      meds: ["Amlodipine 10mg daily", "Atorvastatin 40mg daily"],
      recentVitals: "Home BP avg ~132/84 · last office BP 138/86",
    },
    receivedAt: "12 min ago",
    channel: "Portal",
    subject: "Home BP keeps reading very high",
    preview:
      "My home cuff has read 198/112, then 194/108, three times this morning. Mild headache behind my eyes but no chest pain or shortness of breath. I already took my usual amlodipine. Okay to wait for my visit next week, or do you want me to come in today?",
    category: "needs-attention",
    confidence: 0.44,
    reasoning: ["Severe Hypertension", "New Symptom", "Chart Review Required"],
    recommendation:
      "Repeated severe home BP with headache. Same-day physician review — not a routine portal reply.",
    draftReply:
      "Hi Marcus — thank you for sending these readings so quickly. Numbers in this range need same-day attention rather than waiting for next week's visit. Please call our office now at the number on your portal, or reply here and keep monitoring your BP. If you develop chest pain, shortness of breath, vision changes, or confusion, use emergency services.",
    urgencyLabel: "Critical",
    insight: {
      value: "Home BP ~198/112 · mild headache",
      tone: "critical",
    },
    bodySource: "patient",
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
    draftReply:
      "Hi Eleanor — I'm glad you reached out. Chest tightness and shortness of breath with activity are symptoms we take seriously, especially with your history. Please call the office today so we can arrange same-day evaluation. If the pain worsens, you feel faint, or breathing becomes harder, seek emergency care right away.",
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
    id: "m10",
    patient: {
      name: "Raymond Cole",
      age: 71,
      sex: "M",
      mrn: "MRN 43880",
      initials: "RC",
      summary: "CHF (HFpEF), CKD stage 3. On loop diuretic.",
      meds: ["Furosemide 40mg daily", "Carvedilol 12.5mg BID", "Lisinopril 10mg"],
      recentVitals: "Weight up 4 lb in 5 days · last EF 55%",
    },
    receivedAt: "18 min ago",
    channel: "Portal",
    subject: "Can't catch my breath lying down",
    preview:
      "I've gained about 4 pounds this week and last night I couldn't lie flat without gasping. Ankles are more swollen than usual. Using pillows to sleep.",
    category: "needs-attention",
    confidence: 0.51,
    reasoning: ["Symptom Progression", "Heart Failure Risk", "Chart Review Required"],
    recommendation:
      "Possible CHF exacerbation with orthopnea and rapid weight gain. Same-day clinical review.",
    draftReply:
      "Hi Raymond — the weight gain, orthopnea, and ankle swelling you described sound like fluid overload and deserve prompt follow-up. Please call today for a same-day check; we may need to adjust your diuretic. If breathing worsens at rest or you can't speak in full sentences, seek emergency care.",
    urgencyLabel: "Urgent",
    insight: {
      value: "Orthopnea · +4 lb · ankle swelling",
      tone: "critical",
    },
    bodySource: "patient",
    primaryAction: { id: "page-on-call", label: "Page on-call", icon: "phone" },
    secondaryAction: { id: "flag-callback", label: "Flag callback", icon: "flag", variant: "outline" },
    showReply: true,
  },
  {
    id: "m11",
    patient: {
      name: "Anita Desai",
      age: 45,
      sex: "F",
      mrn: "MRN 51994",
      initials: "AD",
      summary: "Migraine history. No known CAD.",
      meds: ["Sumatriptan PRN"],
      recentVitals: "Last visit 3 months ago",
    },
    receivedAt: "25 min ago",
    channel: "Portal",
    subject: "Worst headache of my life",
    preview:
      "Sudden worst headache of my life about an hour ago. Neck feels stiff and light bothers my eyes. I'm nauseous. This is not like my usual migraines.",
    category: "needs-attention",
    confidence: 0.35,
    uncertain: true,
    reasoning: ["New Symptom", "Neurologic Red Flag", "Chart Review Required"],
    recommendation:
      "Thunderclap headache with meningismus features. Direct to ED evaluation now.",
    draftReply:
      "Hi Anita — a sudden “worst of my life” headache that feels different from your migraines needs urgent evaluation. Please seek emergency care now rather than waiting for a routine reply so we can rule out serious causes. We're here for follow-up afterward.",
    urgencyLabel: "Critical",
    insight: {
      value: "Thunderclap headache ≠ usual migraine",
      tone: "critical",
    },
    bodySource: "patient",
    primaryAction: { id: "page-on-call", label: "Page on-call", icon: "phone" },
    secondaryAction: { id: "flag-callback", label: "Flag callback", icon: "flag", variant: "outline" },
    showReply: true,
  },

  // ── Needs Review ─────────────────────────────────────────────────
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
    draftReply:
      "Hi Priya — sorry the cough is lingering. Continue your controller inhaler as prescribed, and you can use your rescue inhaler at night if needed. If you're not clearly improving in about 5 days, or if wheezing/shortness of breath worsens, message us or schedule a visit and we'll reassess.",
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
    draftReply:
      "Hi Dennis — readings around 130/82 are within your goal range, so no change is needed right now. Keep taking amlodipine as prescribed and continue home checks. We'll review again at your next visit — message us sooner if readings stay above 140/90 or you feel unwell.",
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
    id: "m12",
    patient: {
      name: "Helen Park",
      age: 52,
      sex: "F",
      mrn: "MRN 48602",
      initials: "HP",
      summary: "Osteoarthritis of knee. Trialing PT.",
      meds: ["Acetaminophen PRN", "Diclofenac gel"],
      recentVitals: "Last ortho note 2 weeks ago",
    },
    receivedAt: "55 min ago",
    channel: "Portal",
    subject: "Knee still hurting after PT",
    preview:
      "I've done 4 weeks of physical therapy but going down stairs still hurts a lot. Can we talk about next steps or whether I need imaging?",
    category: "needs-review",
    confidence: 0.76,
    reasoning: ["Symptom Progression", "Existing Care Plan"],
    recommendation:
      "Acknowledge PT progress, outline NSAID/topical plan, offer imaging or follow-up if pain limits function.",
    draftReply:
      "Hi Helen — thank you for the update on PT. Some stair pain can persist after 4 weeks; we can adjust pain control and discuss imaging if function is still limited. Reply here if you'd like us to schedule a follow-up visit to plan next steps.",
    insight: {
      label: "Knee OA",
      value: "4 wks PT · stairs still limited",
    },
    bodySource: "patient",
    primaryAction: { id: "approve-send", label: "Approve + Send", icon: "send" },
    secondaryAction: { id: "recategorize", label: "Recategorize", icon: "flag", variant: "outline" },
    showReply: true,
  },
  {
    id: "m13",
    patient: {
      name: "Luis Ortega",
      age: 38,
      sex: "M",
      mrn: "MRN 53140",
      initials: "LO",
      summary: "Seasonal allergic rhinitis.",
      meds: ["Cetirizine 10mg PRN"],
      recentVitals: "Last visit 9 months ago",
    },
    receivedAt: "1 hr ago",
    channel: "Portal",
    subject: "Allergies are worse this spring",
    preview:
      "Congestion and itchy eyes every morning. Cetirizine helps a little but not enough for work. Is there something stronger I should try?",
    category: "needs-review",
    confidence: 0.84,
    reasoning: ["Existing Care Plan", "Medication Question"],
    recommendation:
      "Suggest added intranasal steroid, continue oral antihistamine, return if no improvement in 1–2 weeks.",
    draftReply:
      "Hi Luis — when daily cetirizine isn't enough, adding a steroid nasal spray (like fluticasone) often helps this time of year. Use it once daily for 1–2 weeks and continue the oral antihistamine. Message us if symptoms aren't better by then.",
    insight: {
      label: "Allergy control",
      value: "Partial response to cetirizine",
    },
    bodySource: "patient",
    primaryAction: { id: "approve-send", label: "Approve + Send", icon: "send" },
    secondaryAction: { id: "recategorize", label: "Recategorize", icon: "flag", variant: "outline" },
    showReply: true,
  },
  {
    id: "m14",
    patient: {
      name: "Carmen Blake",
      age: 63,
      sex: "F",
      mrn: "MRN 42118",
      initials: "CB",
      summary: "Type 2 diabetes. On metformin. Last A1c 7.2%.",
      meds: ["Metformin 1000mg BID"],
      recentVitals: "Home glucose fasting 110–130",
    },
    receivedAt: "1 hr ago",
    channel: "Portal",
    subject: "Confused about my new diet plan",
    preview:
      "The handout says to limit carbs at dinner but I'm not sure what counts. Can someone clarify with simple examples for breakfast and dinner?",
    category: "needs-review",
    confidence: 0.79,
    reasoning: ["Patient Education", "Existing Care Plan"],
    recommendation:
      "Send plain-language carb guidance with meal examples; offer nutrition follow-up if needed.",
    draftReply:
      "Hi Carmen — happy to clarify. Aim for a palm-sized portion of carbs at meals (e.g., 1 slice toast or ½ cup oatmeal at breakfast; ½–1 cup rice/pasta or a small potato at dinner) plus protein and vegetables. Want a quick nutrition visit? We can arrange one.",
    insight: {
      label: "Education",
      value: "Diet plan clarification needed",
    },
    bodySource: "patient",
    primaryAction: { id: "approve-send", label: "Approve + Send", icon: "send" },
    secondaryAction: { id: "recategorize", label: "Recategorize", icon: "flag", variant: "outline" },
    showReply: true,
  },
  {
    id: "m15",
    patient: {
      name: "Jonah Reed",
      age: 27,
      sex: "M",
      mrn: "MRN 54012",
      initials: "JR",
      summary: "Healthy. Mild acne on topical therapy.",
      meds: ["Adapalene gel nightly"],
      recentVitals: "Last visit 5 months ago",
    },
    receivedAt: "2 hr ago",
    channel: "Portal",
    subject: "Skin peeling from acne cream",
    preview:
      "My face is red and peeling after using the adapalene every night. Should I stop it or use it less often?",
    category: "needs-review",
    confidence: 0.88,
    reasoning: ["Medication Side Effect", "Existing Care Plan"],
    recommendation:
      "Advise every-other-night use, moisturizer buffer, resume nightly when tolerated.",
    draftReply:
      "Hi Jonah — peeling and redness are common when starting adapalene. Use it every other night for 1–2 weeks with a gentle moisturizer, then return to nightly if tolerated. Stop and message us if you get swelling, oozing, or severe burning.",
    insight: {
      label: "Adapalene",
      value: "Irritation · space dosing",
    },
    bodySource: "patient",
    primaryAction: { id: "approve-send", label: "Approve + Send", icon: "send" },
    secondaryAction: { id: "recategorize", label: "Recategorize", icon: "flag", variant: "outline" },
    showReply: true,
  },

  // ── Ready to Approve ─────────────────────────────────────────────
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
    channel: "Portal",
    subject: "Need a refill on my thyroid med",
    preview:
      "Hi, can I get a refill for my levothyroxine 75mcg? I'm almost out and I take it every morning.",
    category: "ready-to-approve",
    confidence: 0.96,
    reasoning: ["Prescription Refill", "Standing Protocol", "Existing Care Plan"],
    recommendation:
      "Approve 90-day refill under standing refill protocol. No dose change indicated.",
    draftReply:
      "Hi Sofia — your levothyroxine refill is approved for 90 days and sent to your pharmacy. Keep taking 75 mcg each morning on an empty stomach. Reach out if you notice new symptoms before your next labs.",
    insight: {
      label: "Levothyroxine 75 mcg",
      value: "Protocol OK · last fill 89d",
      priorLabel: "Refills left",
      priorValue: "2",
    },
    bodySource: "patient",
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
    channel: "Portal",
    subject: "Refill for my blood pressure pill",
    preview:
      "Please refill my amlodipine 10mg. I haven't missed doses and I'm due in a few days.",
    category: "ready-to-approve",
    confidence: 0.94,
    reasoning: ["Prescription Refill", "Standing Protocol"],
    recommendation: "Approve 90-day refill under standing refill protocol.",
    draftReply:
      "Hi Walter — your amlodipine 10 mg refill is approved for 90 days and on its way to your pharmacy. Glad to hear you've been consistent with doses. Message us if your home readings change or you have side effects.",
    insight: {
      label: "Amlodipine 10 mg",
      value: "Protocol OK · adherent",
      priorLabel: "Refills left",
      priorValue: "1",
    },
    bodySource: "patient",
    primaryAction: { id: "send-refill", label: "Send refill", icon: "pill" },
    secondaryAction: { id: "flag-callback", label: "Flag review", icon: "flag", variant: "outline" },
    showReply: true,
  },
  {
    id: "m16",
    patient: {
      name: "Nora Nguyen",
      age: 49,
      sex: "F",
      mrn: "MRN 46771",
      initials: "NN",
      summary: "GERD, well controlled on PPI.",
      meds: ["Omeprazole 20mg daily"],
      recentVitals: "Last visit 4 months ago",
    },
    receivedAt: "2 hr ago",
    channel: "Portal",
    subject: "Omeprazole running low",
    preview:
      "Can you send another refill of omeprazole 20mg to my usual pharmacy? It's been working well.",
    category: "ready-to-approve",
    confidence: 0.95,
    reasoning: ["Prescription Refill", "Standing Protocol"],
    recommendation: "Approve 90-day omeprazole refill under standing protocol.",
    draftReply:
      "Hi Nora — omeprazole 20 mg refill is approved for 90 days and sent to your usual pharmacy. Continue once daily as it's been helping. Let us know if heartburn returns.",
    insight: {
      label: "Omeprazole 20 mg",
      value: "Stable · protocol OK",
    },
    bodySource: "patient",
    primaryAction: { id: "send-refill", label: "Send refill", icon: "pill" },
    secondaryAction: { id: "flag-callback", label: "Flag review", icon: "flag", variant: "outline" },
    showReply: true,
  },
  {
    id: "m17",
    patient: {
      name: "Thomas Greene",
      age: 67,
      sex: "M",
      mrn: "MRN 40392",
      initials: "TG",
      summary: "BPH. On tamsulosin, stable.",
      meds: ["Tamsulosin 0.4mg nightly"],
      recentVitals: "Last urology note 6 months ago",
    },
    receivedAt: "3 hr ago",
    channel: "Portal",
    subject: "Need more tamsulosin",
    preview:
      "Requesting a refill of tamsulosin 0.4mg. Symptoms still controlled. Same dose please.",
    category: "ready-to-approve",
    confidence: 0.93,
    reasoning: ["Prescription Refill", "Standing Protocol"],
    recommendation: "Approve 90-day tamsulosin refill under standing protocol.",
    draftReply:
      "Hi Thomas — tamsulosin 0.4 mg refill is approved for 90 days. Continue nightly as before since symptoms are controlled. Message us if urinary symptoms worsen.",
    insight: {
      label: "Tamsulosin 0.4 mg",
      value: "Stable symptoms · refill OK",
    },
    bodySource: "patient",
    primaryAction: { id: "send-refill", label: "Send refill", icon: "pill" },
    secondaryAction: { id: "flag-callback", label: "Flag review", icon: "flag", variant: "outline" },
    showReply: true,
  },
  {
    id: "m18",
    patient: {
      name: "Maya Singh",
      age: 34,
      sex: "F",
      mrn: "MRN 52560",
      initials: "MS",
      summary: "Oral contraceptive for cycle control.",
      meds: ["Norgestimate/ethinyl estradiol"],
      recentVitals: "Last visit 8 months ago · BP normal",
    },
    receivedAt: "3 hr ago",
    channel: "Portal",
    subject: "Birth control refill",
    preview:
      "Hi, I'm almost out of my birth control pills. Can you send a refill to CVS on Market Street?",
    category: "ready-to-approve",
    confidence: 0.91,
    reasoning: ["Prescription Refill", "Standing Protocol"],
    recommendation: "Approve OC refill under standing protocol; no red flags in chart.",
    draftReply:
      "Hi Maya — your birth control refill is approved and sent to the CVS on Market Street. Continue as prescribed. Reach out if you have any new headaches, chest pain, or leg swelling.",
    insight: {
      label: "Combined OC",
      value: "Protocol OK · BP documented",
    },
    bodySource: "patient",
    primaryAction: { id: "send-refill", label: "Send refill", icon: "pill" },
    secondaryAction: { id: "flag-callback", label: "Flag review", icon: "flag", variant: "outline" },
    showReply: true,
  },

  // ── Routed ───────────────────────────────────────────────────────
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
    draftReply:
      "Hi Grace — we've passed your immunization-record request to our records team. They'll send your documents through the portal; please allow 1–2 business days.",
    bodySource: "patient",
    primaryAction: { id: "acknowledge", label: "Got it", icon: "check" },
    showReply: true,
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
    channel: "Portal",
    subject: "Want to schedule a follow-up",
    preview:
      "I'd like to book a follow-up for my back next week if possible. Mornings work best.",
    category: "routed",
    confidence: 0.9,
    reasoning: ["Scheduling Request", "Administrative Request"],
    recommendation: "Routed to scheduling. Informational only for physician.",
    draftReply:
      "Hi Hassan — thanks for requesting a follow-up. Our scheduling team will reach out with morning openings next week. Reply here if your availability changes.",
    bodySource: "patient",
    primaryAction: { id: "acknowledge", label: "Got it", icon: "check" },
    showReply: true,
  },
  {
    id: "m19",
    patient: {
      name: "Irene Walsh",
      age: 55,
      sex: "F",
      mrn: "MRN 44930",
      initials: "IW",
      summary: "Stable hypertension.",
      meds: ["Losartan 50mg daily"],
      recentVitals: "Last visit 2 months ago",
    },
    receivedAt: "4 hr ago",
    channel: "Portal",
    subject: "Update my pharmacy on file",
    preview:
      "Please change my preferred pharmacy to Walgreens on Oak Avenue. I moved closer to that one.",
    category: "routed",
    confidence: 0.97,
    reasoning: ["Administrative Request", "Standing Protocol"],
    recommendation: "Routed to front desk / Rx coord to update pharmacy preference.",
    draftReply:
      "Hi Irene — we've updated your preferred pharmacy request for our front desk team. They'll confirm Walgreens on Oak Avenue on your profile shortly.",
    bodySource: "patient",
    primaryAction: { id: "acknowledge", label: "Got it", icon: "check" },
    showReply: true,
  },
  {
    id: "m20",
    patient: {
      name: "Peter Moss",
      age: 41,
      sex: "M",
      mrn: "MRN 51288",
      initials: "PM",
      summary: "Healthy. Pre-op forms pending for elective procedure.",
      meds: ["None"],
      recentVitals: "Pre-op labs ordered by surgery",
    },
    receivedAt: "5 hr ago",
    channel: "Portal",
    subject: "Forms for my upcoming surgery",
    preview:
      "The surgery center asked me to confirm you received my clearance paperwork. Can someone check?",
    category: "routed",
    confidence: 0.89,
    reasoning: ["Administrative Request", "Standing Protocol"],
    recommendation: "Routed to care coordinator to confirm pre-op packet status.",
    draftReply:
      "Hi Peter — we've routed your pre-op paperwork question to our care coordinator, who will confirm status with the surgery center and update you in the portal.",
    bodySource: "patient",
    primaryAction: { id: "acknowledge", label: "Got it", icon: "check" },
    showReply: true,
  },

  // ── Waiting ──────────────────────────────────────────────────────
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
      "Got your note about fasting labs. I'll try to get to the lab this week after work.",
    category: "waiting",
    confidence: 0.88,
    reasoning: ["Chart Review Required", "Existing Care Plan"],
    recommendation: "Waiting on patient to complete ordered labs. No action until results return.",
    draftReply:
      "Hi Beatrice — thanks for confirming. Please complete the fasting glucose and A1c when you can this week; once results are in we'll message next steps for your care plan.",
    insight: {
      label: "Pending",
      value: "Fasting glucose + A1c",
    },
    bodySource: "patient",
    primaryAction: { id: "nudge", label: "Nudge patient", icon: "bell" },
    secondaryAction: { id: "acknowledge", label: "Dismiss", icon: "check", variant: "outline" },
    showReply: true,
  },
  {
    id: "m21",
    patient: {
      name: "Olivia Chen",
      age: 32,
      sex: "F",
      mrn: "MRN 53301",
      initials: "OC",
      summary: "Possible UTI. Culture pending.",
      meds: ["Macrobid started yesterday"],
      recentVitals: "Seen in clinic yesterday",
    },
    receivedAt: "6 hr ago",
    channel: "Portal",
    subject: "Still waiting on my culture result",
    preview:
      "You said you'd message when the urine culture comes back. Just checking in — still having some burning.",
    category: "waiting",
    confidence: 0.86,
    reasoning: ["Lab Pending", "Existing Care Plan"],
    recommendation: "Await culture; reassure and continue current antibiotic unless result changes plan.",
    draftReply:
      "Hi Olivia — thanks for checking in. Continue Macrobid as prescribed; we'll message as soon as the culture result posts. If fever, flank pain, or vomiting develops, seek urgent care.",
    insight: {
      label: "Pending",
      value: "Urine culture result",
    },
    bodySource: "patient",
    primaryAction: { id: "nudge", label: "Nudge lab", icon: "bell" },
    secondaryAction: { id: "acknowledge", label: "Dismiss", icon: "check", variant: "outline" },
    showReply: true,
  },
  {
    id: "m22",
    patient: {
      name: "Frank Diaz",
      age: 59,
      sex: "M",
      mrn: "MRN 41855",
      initials: "FD",
      summary: "New statin start last week. LFTs ordered.",
      meds: ["Atorvastatin 20mg daily"],
      recentVitals: "Baseline lipids elevated; LFTs pending",
    },
    receivedAt: "8 hr ago",
    channel: "Portal",
    subject: "Did my liver labs come back?",
    preview:
      "I got blood drawn Monday for the liver tests before staying on the statin. Any update yet?",
    category: "waiting",
    confidence: 0.87,
    reasoning: ["Lab Pending", "Medication Monitoring"],
    recommendation: "Await LFT result before dose counseling; no action until labs return.",
    draftReply:
      "Hi Frank — liver labs from Monday are still pending. We'll review them as soon as they return and confirm whether to stay on the current statin dose. Keep taking atorvastatin unless we say otherwise.",
    insight: {
      label: "Pending",
      value: "Baseline LFTs",
    },
    bodySource: "patient",
    primaryAction: { id: "nudge", label: "Nudge patient", icon: "bell" },
    secondaryAction: { id: "acknowledge", label: "Dismiss", icon: "check", variant: "outline" },
    showReply: true,
  },
]
