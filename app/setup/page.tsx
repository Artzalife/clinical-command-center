"use client"

import { WorkflowSetupWizard } from "@/components/workflow-setup/workflow-setup-wizard"

export default function SetupPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(to_bottom,white_0%,oklch(0.94_0.018_220)_40%,oklch(0.94_0.018_220)_100%)]">
      <WorkflowSetupWizard />
    </main>
  )
}
