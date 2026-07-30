

\# PROJECT CONTEXT

The purpose of this design edit work is to add a new entry point that strengthens the product strategy without changing the existing dashboard.

Going forward, the existing dashboard will be called “Today’s overview”

Do not redesign the Today’s overview screen unless explicitly asked.

This project is adding a NEW entry point before Today's Overview.

The onboarding should fit inside an existing clinician portal (Epic/Cerner/Athena style).

\---

\# GOAL

Design a Trust & Workflow Setup experience.

Purpose:

Allow organizations and clinicians to define workflow preferences before AI begins assisting.

The onboarding should communicate that AI follows the organization's workflow rather than replacing it.

After onboarding, users land on the existing Today's Overview.

Flow

Login

↓

Workflow Setup

↓

Today's Overview (existing)

↓

Inbox (will design later)

\---

\# DESIGN PERSONA

Primary design path:

Primary Care Physician

At the beginning of onboarding, show a role selection screen.

Display options such as:

\- Physician  
\- Nurse Practitioner  
\- Physician Assistant  
\- RN  
\- MA  
\- Front Desk  
\- Scheduler  
\- Administrator

Only fully design the Physician workflow.

The remaining roles only need to be represented as selectable options.

\---

\# ONBOARDING

Create these screens.

\#\# 1\. Welcome

Explain that every practice works differently.

The Clinical AI model will learn the organization's workflow before assisting.

CTA:

Begin Setup

\---

\#\# 2\. Role

Select role.

Use Physician as the primary path.

\---

\#\# 3\. Message Ownership

Choose who handles common message types.

Examples:

Medication Refills

Lab Results

Scheduling

Billing

Prior Authorizations

Referral Requests

New Symptoms

Each row should allow assigning ownership.

Examples:

MA

RN

Physician

Scheduler

Billing

\---

\#\# 4\. Appointment Policies

Choose when AI should recommend scheduling instead of messaging. Have the choice to set each as automatic or human in the loop, needing approval.

Examples:

☑ New symptoms

☑ Medication changes

☑ Multiple concerns

☑ Estimated response \> 5 minutes

☑ Custom Rule

\---

\#\# 5\. Response Expectations

Choose response goals.

Examples:

24 hours

48 hours

3 business days

Custom

Explain these become countdowns shown in Today's Overview.

\---

\#\# 6\. Automation Preferences

AI should always be conservative.

Options:

○ Recommend Only

○ Route High Confidence Administrative Messages

○ Organization Approved Auto Routing

Clinical decisions are never automated.

\---

\#\# 7\. Safety Commitments

Show trust principles.

✓ AI never diagnoses

✓ AI never invents information

✓ AI never hides messages

✓ Uncertain messages remain uncategorized

✓ Every recommendation is explainable

CTA:

Continue to Today's Overview

\---

\# IMPORTANT

Do not redesign Today's Overview.

The purpose of this work is to create the onboarding experience only.

Maintain visual consistency with the existing portal.

\---

\# DESIGN PRINCIPLES

\- Enterprise healthcare software  
\- Calm  
\- Professional  
\- Minimal  
\- Explainable AI  
\- Human-in-the-loop  
\- High trust  
\- Conservative automation