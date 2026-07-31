# Smartbox MD — Configure, trust, and refine the assistant — heuristic audit

**Auditor:** Claude (ux-audit skill)
**Date:** 2026-07-31
**Screens reviewed:** 9
**User goal:** A clinician should be able to configure AI to support their unique workflow, understand exactly how it will behave, and feel confident trusting it with their inbox while remaining in control.

## Summary

Setup does the right trust work early: it teaches how the clinician already works, defaults to Recommend only, and ends with explicit safety commitments. The biggest gap against the goal is that expectations never close the loop — there is no preview of how this clinician’s choices will behave before Smart View starts acting, and Smart View’s categories and recommendations do not clearly echo what was taught. Mixed urgency inside Clinical attention and the Smart View (10) vs Inbox (15) count gap then undercut the promise that the assistant is predictable and never hides work. Accessibility remains a real risk: muted text-xs labels and tiny Up/Down controls make core trust and refinement tasks harder than they should be.

## Findings by screen

### 2. Configure AI around your workflow

#### 2.1 🟠 Setup chrome uses undersized muted text throughout (`setup-muted-meta-text-too-small`)

- **Heuristic:** [A11Y.1 (WCAG 1.4.3 Contrast Minimum)](https://www.w3.org/WAI/WCAG21/quickref/) + A11Y.3 (Visual hierarchy) + [Krug (Don't make me think)](https://sensible.com/dont-make-me-think/)
- **Severity:** 3 (Major)
- **Screen:** `02-setup-about.png`
- **Region:** x=18%, y=6%, w=64%, h=14%
- **What we see:** WORKFLOW SETUP, Step n of 6 · …, supporting descriptions, and Back rely on small muted-foreground type on white across welcome, about, automation, and safety.
- **Why it matters:** Orientation text tells clinicians where they are while teaching the assistant. If step labels and trust copy are hard to read, customization feels fragile instead of deliberate.
- **Recommendation:** Set a floor of 14px for instructional/meta UI text, darken muted tokens used for essential orientation, and reserve text-xs only for optional captions.


### 3. Configure AI around your workflow

#### 3.1 🟠 Common situations asks for too many exclusive decisions at once (`setup-situations-decision-overload`)

- **Heuristic:** [Hick's Law](https://lawsofux.com/hicks-law/) + [Miller's Law](https://lawsofux.com/millers-law/) + [Gerhardt-Powals (Limit data density)](https://en.wikipedia.org/wiki/Heuristic_evaluation#Gerhardt-Powals'_cognitive_engineering_principles)
- **Severity:** 3 (Major)
- **Screen:** `03-setup-situations.png`
- **Region:** x=15%, y=25%, w=70%, h=55%
- **What we see:** How do you handle common situations? stacks multiple clinical scenarios, each with 4–5 mutually exclusive action chips (Review myself, Quick approval, Delegate, Route, Other, etc.) on one long scroll.
- **Why it matters:** Trust begins through thoughtful customization. Decision overload pushes clinicians to accept defaults blindly, so later Smart View routing won’t feel like “my workflow” even though they completed setup.
- **Recommendation:** Lead with 2–3 high-impact situations and progressive disclosure (“Add more situations”), or use fewer exclusive choices per scenario with a clear default and Edit later.


### 4. Configure AI around your workflow

#### 4.1 🟠 Priority Up/Down controls are tiny and low-contrast (`setup-priority-controls-tiny`)

- **Heuristic:** A11Y.2 (Target size) + A11Y.1 (Contrast) + [Fitts's Law](https://lawsofux.com/fittss-law/)
- **Severity:** 3 (Major)
- **Screen:** `04-setup-priorities.png`
- **Region:** x=70%, y=28%, w=18%, h=40%
- **What we see:** Each priority row uses small grey Up / Down text buttons plus a drag handle. Helper copy Drag to reorder is text-xs muted grey. Always marked urgent sits below as a separate guardrail list.
- **Why it matters:** Priority order is a core trust control — it defines what the assistant surfaces first. Tiny targets make that control feel secondary and harder to adjust when refining later.
- **Recommendation:** Replace Up/Down text with ≥44px icon buttons, darken labels, and make the entire row the drag affordance with visible focus rings.


### 6. Configure AI around your workflow

#### 6.1 🔴 Setup never shows how this clinician’s choices will behave (`setup-no-behavior-preview-before-smart-view`)

- **Heuristic:** TRUST.1 (Clear system status) + [Nielsen #1 (Visibility of system status)](https://www.nngroup.com/articles/ten-usability-heuristics/) + [Recognition rather than recall (Nielsen #6)](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Severity:** 4 (Catastrophe)
- **Screen:** `06-setup-safety.png`
- **Region:** x=18%, y=22%, w=64%, h=55%
- **What we see:** Step 6 presents generic safety promises and a readiness checkbox, then Continue to Smart View. There is no summary of this clinician’s role, situation answers, priority order, Always marked urgent list, or Recommend only automation level before the assistant starts organizing the inbox.
- **Why it matters:** Success for configuration is “expectations are clear before AI takes action.” Generic commitments build partial trust, but without a concrete “here’s how we’ll help you” preview the clinician cannot verify the assistant understood their workflow before handing over the inbox.
- **Recommendation:** Add a short confirmation step (or expand Safety) that restates their choices in plain language — e.g. “Recommend only · Urgent clinical first · Chest pain always urgent · Refills: quick approval” — with Edit links back to each step before Continue to Smart View.

#### 6.2 🟡 Readiness checkbox confirms promises, not this clinician’s workflow (`safety-checkbox-without-personal-summary`)

- **Heuristic:** [Voice and tone fit the moment (content design)](https://uxcontent.com/10-content-design-heuristics/) + [Nielsen #5 (Error prevention)](https://www.nngroup.com/articles/ten-usability-heuristics/) + [Fogg (Ability)](https://behaviormodel.org/)
- **Severity:** 2 (Minor)
- **Screen:** `06-setup-safety.png`
- **Region:** x=18%, y=72%, w=64%, h=10%
- **What we see:** Continue to Smart View stays gated behind I’ve read these commitments and I’m ready to continue with this workflow, while the card only lists product-wide promises.
- **Why it matters:** A click-through on generic promises can feel like liability theater instead of informed consent about how their specific assistant will behave.
- **Recommendation:** Pair the checkbox with a personal workflow summary above it, or change the label to confirm both: “I’ve reviewed how Smart View will help me and these commitments.”


### 7. Experience Smart View

#### 7.1 🔴 Clinical attention mixes urgent and non-urgent work (`smart-clinical-attention-mixes-urgency`)

- **Heuristic:** [Nielsen #2 (Match between system and the real world)](https://www.nngroup.com/articles/ten-usability-heuristics/) + [Gerhardt-Powals (Reduce uncertainty)](https://en.wikipedia.org/wiki/Heuristic_evaluation#Gerhardt-Powals'_cognitive_engineering_principles) + TRUST.1 (Clear system status)
- **Severity:** 4 (Catastrophe)
- **Screen:** `07-smart-view.png`
- **Region:** x=5%, y=18%, w=22%, h=14%
- **What we see:** The Clinical attention filter shows count 5 and surfaces Urgent hemoptysis/fever cards alongside review and clarification items that have no Urgent stripe.
- **Why it matters:** High-priority work should be immediately visible and recommendations should feel predictable. Mixing severities forces re-triage inside the “attention” bucket and teaches clinicians not to trust the label.
- **Recommendation:** Rename to a neutral bucket (e.g. Needs your review) or split Urgent clinical from other clinical follow-ups so the filter name matches severity.

#### 7.2 🟠 Smart View categories don’t echo the language taught in setup (`journey-setup-language-does-not-map-to-smart-view`)

- **Heuristic:** [Nielsen #4 (Consistency and standards)](https://www.nngroup.com/articles/ten-usability-heuristics/) + [Consistent terminology (content design)](https://uxcontent.com/10-content-design-heuristics/) + [Recognition rather than recall (Nielsen #6)](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Severity:** 3 (Major)
- **Screen:** `07-smart-view.png`
- **Region:** x=4%, y=16%, w=70%, h=16%
- **What we see:** Setup priorities use labels like Urgent clinical concerns, Routine work that can be completed quickly, and Medication requests. Smart View filters instead show Clinical attention, Routine Refills, and Appointments and routing.
- **Why it matters:** Trust depends on recognizing that Smart View is the workflow they just taught. Different names make the assistant feel like a separate product rather than a personalized continuation of setup.
- **Recommendation:** Reuse the clinician’s priority labels (or clear mappings) as Smart View section/filter names, and show a one-line “Organized from your priorities” cue near the filters.

#### 7.3 🟠 Card CTAs don’t show why they match this clinician’s setup (`smart-actions-not-tied-to-taught-workflow`)

- **Heuristic:** TRUST.1 (Clear system status) + [Nielsen #1 (Visibility of system status)](https://www.nngroup.com/articles/ten-usability-heuristics/) + [Specific, not generic (content design)](https://uxcontent.com/10-content-design-heuristics/)
- **Severity:** 3 (Major)
- **Screen:** `07-smart-view.png`
- **Region:** x=5%, y=70%, w=42%, h=18%
- **What we see:** Urgent cards offer Page on-call and Set soonest appointment with an AI rationale about clinical severity, but no link back to the situation/priority/automation choices made in setup.
- **Why it matters:** Recommendations feel trustworthy when they are predictable from what the clinician taught. Without that tether, CTAs look like the AI deciding for them — the opposite of “assistant, not replacement.”
- **Recommendation:** Add a short “Because you prefer…” line or tooltip on recommended actions (e.g. “Because new symptoms → review myself / urgent clinical first”), and demote actions that conflict with Recommend only.

#### 7.4 🟠 Smart View (10) vs Inbox (15) conflicts with “never hides messages” (`smart-count-gap-vs-never-hides-promise`)

- **Heuristic:** TRUST.1 (Clear system status) + [Nielsen #1 (Visibility of system status)](https://www.nngroup.com/articles/ten-usability-heuristics/) + [Honest about uncertainty (content design)](https://uxcontent.com/10-content-design-heuristics/)
- **Severity:** 3 (Major)
- **Screen:** `07-smart-view.png`
- **Region:** x=62%, y=4%, w=34%, h=8%
- **What we see:** Safety promises “AI never hides messages,” but the header shows Smart View (10) beside Inbox (15) with no explanation of the five-message gap.
- **Why it matters:** A clinician auditing trust will notice the missing five and wonder whether the assistant suppressed work — exactly the fear the safety step tried to close.
- **Recommendation:** Explain the gap inline (“10 of 15 in Smart View · 5 remain in Inbox / uncategorized”) and link uncertain or out-of-scope items so the never-hides commitment stays visible in the product, not only in setup.

#### 7.5 🟠 Current assistance level is invisible on Smart View (`smart-no-automation-level-status`)

- **Heuristic:** [Nielsen #1 (Visibility of system status)](https://www.nngroup.com/articles/ten-usability-heuristics/) + [Shneiderman (Support internal locus of control)](https://www.cs.umd.edu/~ben/goldenrules.html) + [Nielsen #3 (User control and freedom)](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Severity:** 3 (Major)
- **Screen:** `07-smart-view.png`
- **Region:** x=78%, y=18%, w=18%, h=12%
- **What we see:** Smart View shows filter tiles and Workflow settings, but nowhere displays the active assistance level (Recommend only vs assist with routine admin vs org workflows).
- **Why it matters:** Refinement succeeds when clinicians know they can raise or lower automation anytime and see what is active now. Without a status cue, Workflow settings feels like opaque config rather than a safe dial.
- **Recommendation:** Surface a persistent chip near Workflow settings — e.g. “Assistance: Recommend only · Change” — that opens the automation step directly.

#### 7.6 🟠 Each message card presents too many concurrent actions (`smart-card-action-overload`)

- **Heuristic:** [Hick's Law](https://lawsofux.com/hicks-law/) + [Miller's Law](https://lawsofux.com/millers-law/) + [Gerhardt-Powals (Limit data density)](https://en.wikipedia.org/wiki/Heuristic_evaluation#Gerhardt-Powals'_cognitive_engineering_principles)
- **Severity:** 3 (Major)
- **Screen:** `07-smart-view.png`
- **Region:** x=5%, y=48%, w=44%, h=42%
- **What we see:** A single urgent card exposes View thread, View chart, two primary-looking CTAs (Page on-call + Set soonest appointment), Reply message disclosure, patient text, and AI recommendation before the clinician can clear the item.
- **Why it matters:** Smart View should reduce cognitive burden. Dual competing primaries recreate inbox overload inside the “assisted” view and weaken the sense that the assistant narrowed the work.
- **Recommendation:** One primary CTA per card; demote the second action to overflow. Keep View chart as an icon with an accessible name, and collapse Reply behind the primary path.

#### 7.7 🟠 Card metadata and labels are too small and low contrast (`smart-secondary-text-a11y`)

- **Heuristic:** [A11Y.1 (WCAG 1.4.3 Contrast Minimum)](https://www.w3.org/WAI/WCAG21/quickref/) + A11Y.3 (Visual hierarchy)
- **Severity:** 3 (Major)
- **Screen:** `07-smart-view.png`
- **Region:** x=8%, y=58%, w=40%, h=10%
- **What we see:** FROM PATIENT / SUMMARIZED FROM PATIENT, ages (46M), timestamps (8m ago), filter subtext (Respond within 24…), and Reply message use text-xs muted grey on white/light surfaces.
- **Why it matters:** These strings carry trust-critical context: source (patient vs summary), age of the alert, and response expectation. If unreadable, clinicians cannot verify the assistant’s framing.
- **Recommendation:** Raise metadata to ≥14px and darken to ≥4.5:1 contrast. Stop truncating filter SLA subtext; wrap or abbreviate intentionally (24h response).

#### 7.8 🟠 Workflow preferences reset on full page reload (`journey-setup-state-not-persisted`)

- **Heuristic:** [Nielsen #3 (User control and freedom)](https://www.nngroup.com/articles/ten-usability-heuristics/) + [Jakob's Law](https://lawsofux.com/jakobs-law/) + [Shneiderman (Permit easy reversal of actions)](https://www.cs.umd.edu/~ben/goldenrules.html)
- **Severity:** 3 (Major)
- **Screen:** `07-smart-view.png`
- **Region:** x=78%, y=18%, w=18%, h=12%
- **What we see:** Completing setup reaches Smart View in-session, but a hard navigation/remount returns the user to Welcome. Preferences appear session-only even though Workflow settings exists for refinement.
- **Why it matters:** Safe experimentation requires that raising or lowering automation sticks. Losing prefs on refresh makes refinement feel risky and undermines “change anytime.”
- **Recommendation:** Persist completed prefs (localStorage or account) while optionally resetting handled-message demo state on refresh. Gate /setup only when prefs are missing.


### 8. Experience Smart View

#### 8.1 🟡 Workflow settings doesn’t signal safe refinement of the assistant (`workflow-settings-label-obscures-refinement`)

- **Heuristic:** [Plain language (content design)](https://uxcontent.com/10-content-design-heuristics/) + [Nielsen #2 (Match between system and the real world)](https://www.nngroup.com/articles/ten-usability-heuristics/) + First-time-user (clear path forward)
- **Severity:** 2 (Minor)
- **Screen:** `08-smart-view-full.png`
- **Region:** x=78%, y=18%, w=18%, h=12%
- **What we see:** The only mid-journey entry to change guardrails/automation is a button labeled Workflow settings with a slider icon, sitting beside filter tiles.
- **Why it matters:** Task success is feeling safe to experiment with automation levels. “Workflow settings” sounds like admin config, not “adjust how much the assistant does for me.”
- **Recommendation:** Rename to Adjust assistant or Your workflow with the active mode in the label, and open on the automation step when refinement is the intent.


### 9. Experience Smart View

#### 9.1 🟠 Disabled Inbox Open buttons break the “inbox remains as is” promise (`inbox-open-breaks-remains-as-is-promise`)

- **Heuristic:** [Nielsen #3 (User control and freedom)](https://www.nngroup.com/articles/ten-usability-heuristics/) + TRUST.1 (Clear system status) + [Nielsen #9 (Help users recognize, diagnose, and recover from errors)](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Severity:** 3 (Major)
- **Screen:** `10-inbox.png`
- **Region:** x=82%, y=28%, w=12%, h=50%
- **What we see:** Welcome promised Your inbox remains as is, one click away. Inbox lists familiar rows, but every Open control is disabled. Subcopy only says Open Smart View for assisted routing.
- **Why it matters:** Control and trust depend on a real escape hatch back to the familiar portal. A dead Open control makes the safety claim feel untrue the first time clinicians test it.
- **Recommendation:** Enable Open to a read-only thread preview, or replace it with View in Smart View that works. If demo-limited, label the control Demo: open in Smart View.

#### 9.2 🟡 Inbox snippets and timestamps are hard to read (`inbox-small-snippet-contrast`)

- **Heuristic:** [A11Y.1 (WCAG 1.4.3 Contrast Minimum)](https://www.w3.org/WAI/WCAG21/quickref/) + A11Y.3 (Visual hierarchy)
- **Severity:** 2 (Minor)
- **Screen:** `10-inbox.png`
- **Region:** x=8%, y=30%, w=70%, h=12%
- **What we see:** Message previews and relative times use small light-grey text; many snippets truncate mid-word.
- **Why it matters:** Inbox is the control surface clinicians use to verify the assistant didn’t miss or hide work. Illegible previews make that audit harder.
- **Recommendation:** Increase snippet/timestamp size and contrast; truncate on word boundaries; show 2 lines for clinical subjects.


## Things that work well

- Welcome frames setup as learning the clinician’s workflow, keeps Inbox one click away, and states preferences can change anytime.
- Assistant help defaults to Recommend only (“I review everything before action is taken”), which matches remaining in control.
- Priorities plus Always marked urgent give concrete guardrails before the assistant runs.
- Safety commitments draw a clear line (never diagnoses, never invents, never hides, uncertain stays uncategorized, recommendations explainable).
- Smart View cards show Urgent stripes and AI rationale, and Workflow settings stays reachable for later refinement.

## What we couldn't audit from screenshots alone

- Measure contrast ratios for muted-foreground on white for text-xs labels and meta copy (WCAG 1.4.3).
- Keyboard order through situation chips, priority Up/Down, automation cards, and dual CTAs on urgent cards.
- Screen reader announcements when filter counts and Smart View (n) update after Handle/Done.
- Focus management when Workflow settings returns the user into setup mid-flow.
- Confirm touch target sizes for Up/Down reorder controls and Reply message chevron on clinic hardware.
- Resolve Next.js hydration error overlay captured during setup — it blocks the demo journey.
