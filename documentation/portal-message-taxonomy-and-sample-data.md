# Portal Message Taxonomy & Sample Data
Derived from r/nursepractitioner and r/[deleted] clinician discussion threads on patient portal message volume and triage.

## Key insight: there are two independent axes, not one

The current design (Critical / Urgent / Routine → stage) models **clinical risk**. The Reddit data shows working clinicians actually sort on a second axis just as often: **can this be resolved inside the message thread, or does it require an appointment / staff-only routing / clarification first.**

These two axes are mostly independent. A message can be low-risk but still require an appointment (a new symptom that's clearly not an emergency). A message can be resolvable in-thread but still be urgent (a same-day refill for someone who's out of a maintenance medication). Collapsing these into one severity scale loses information clinicians clearly rely on.

**Axis 1 — Clinical risk:** Critical / Urgent / Routine (unchanged from current design)

**Axis 2 — Resolution path:**
- **Resolvable in-thread** — a quick reply fully addresses it (simple yes/no question, refill with no complications)
- **Needs appointment** — anything requiring assessment, a new medication, a dose change, or a new symptom. Multiple commenters used nearly identical rules: if it takes more than one sentence or a couple minutes of clinical thinking, it becomes a visit, not a reply.
- **Needs staff-only routing** — FMLA/work notes, rescheduling, refill verification against pharmacy records — administrative, never needs the clinician's clinical judgment, only their sign-off if any.
- **Needs clarification** — message is too vague to act on (e.g., "can you call me?" with zero context). Not resolvable and not yet routable until more information exists.

## Revised stage logic

| Risk | Resolution path | Stage | CTA |
|---|---|---|---|
| Critical/Urgent | any | Needs Attention | Page on-call / Flag callback (unchanged — risk always wins) |
| Routine | Resolvable in-thread | Needs Review | AI-drafted reply, clinician confirms/edits/sends |
| Routine | Needs appointment | **New: Route to Visit** | One-tap "Send appointment request" — not a clinical approval, a routing action |
| Routine | Needs staff-only routing | Routed to Care Team | No clinician action; staff handles |
| Routine | Needs clarification | **New: Needs Clarification** | One-tap templated reply requesting specifics |

The "Route to Visit" and "Needs Clarification" buckets are new — they didn't exist in the earlier design and appear to be the single most common actions described in the thread (far more common than anything urgent).

## Sample messages (realistic, drawn from patterns in the thread)

| Patient message (paraphrased/composite, not real patient data) | Context | Risk | Resolution path | Stage | CTA |
|---|---|---|---|---|---|
| "I've had this cough for 2 weeks and now there's some blood in what I'm coughing up." | No recent visit | Urgent | — | Needs Attention | Page on-call |
| "My daughter has had a 104° fever for 2 days and is barely responding to me." | Pediatric | Critical | — | Needs Attention | Page on-call |
| "Can I get a refill on my lisinopril? I'm almost out." | Seen 3 months ago, refills available | Routine | Resolvable in-thread | Needs Review → one-tap approve | Approve refill |
| "I think I have a UTI again — burning when I pee. Can you send something to the pharmacy?" | No recent visit, self-diagnosed, requesting antibiotics without exam | Routine | Needs appointment | Route to Visit | Send appointment request |
| "Can you call me?" | No other content | Routine (unknown) | Needs clarification | Needs Clarification | Request more info (templated) |
| [Three paragraphs of history, a complaint about a prior provider, and buried in the last line: "also can you refill my metformin and I've been having some dizziness"] | Long, unstructured | Routine, but contains an embedded ask worth surfacing | Resolvable in-thread, once extracted | Needs Review, AI-flagged "buried request detected" | View AI-extracted summary → draft reply |
| "Is it okay to take my blood pressure medicine with ibuprofen? I have a headache." | Existing patient, existing med | Routine | Resolvable in-thread | Needs Review | Send quick reply |
| "Can you fill out my FMLA paperwork for my surgery next month?" | Administrative | Routine | Needs staff-only routing | Routed to Care Team | No clinician action |
| "I need to reschedule next week's appointment." | Administrative | Routine | Needs staff-only routing | Routed to Care Team | No clinician action |
| "We talked about changing my dose last week but I really can't talk about medication right now — my husband is having an affair and I'm a mess. Can you just send the new prescription?" | Recent visit, but emotionally destabilized; dose change was discussed but not finalized | Routine on paper, but risky to auto-approve | Needs appointment (re-evaluation), NOT resolvable in-thread despite recent visit | Route to Visit — do not auto-approve | Flag: recent visit ≠ safe to auto-approve a dose change |
| "Helllooo?? Did anyone see my message from yesterday??" | Follow-up to an already-queued message | Routine | Duplicate/no new info | Should not create a new urgency signal or a new queue item | Surface original thread, don't re-triage |

## Design implication worth flagging back to yourself

The "husband is having an affair" example is a real, reported case where a recent visit *should have* qualified a dose-change request for fast approval, but the patient's emotional state at the time of messaging made that unsafe — and it went wrong when approved quickly. This is a good argument for **never fully auto-approving dose changes or new prescriptions**, even when they'd otherwise meet "recent visit, low complexity" criteria — that category may need a mandatory human read every time, not just a bulk-approve candidate.

## Suggested CTA copy (grounded in what clinicians in the thread actually use)

- **Route to Visit**: "Send appointment request" — mirrors the near-universal dot-phrase pattern of telling patients their concern needs to be addressed at a visit.
- **Needs Clarification**: "Request more details" — templated ask for specifics, addressing the "can you call me?" problem directly.
- **Duplicate/follow-up nudge**: no new CTA — surface the original item instead of creating a second one, so impatient re-messages don't inflate the queue or falsely read as new urgency.
