"use client"

import type { ReactNode } from "react"
import { ResolutionsProvider } from "@/components/resolutions-provider"
import { WorkflowSetupProvider } from "@/components/workflow-setup-provider"

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <WorkflowSetupProvider>
      <ResolutionsProvider>{children}</ResolutionsProvider>
    </WorkflowSetupProvider>
  )
}
