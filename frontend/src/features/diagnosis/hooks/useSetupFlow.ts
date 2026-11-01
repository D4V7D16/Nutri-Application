import { useState } from 'react'
import { findFirstIncompleteTab } from '../lib/setupStatus'
import type { SetupMode, SetupTab } from '../types'
import { useSetupStatus } from './useSetupStatus'

// First run walks through the incomplete tabs and ends on a success state; afterwards tabs are free to edit.
export function useSetupFlow() {
  const status = useSetupStatus()
  const [mode, setMode] = useState<SetupMode>(() => (status.isComplete ? 'editing' : 'first-run'))
  const [activeTab, setActiveTab] = useState<SetupTab>(() => findFirstIncompleteTab(status) ?? 'conditions')
  const [showSuccess, setShowSuccess] = useState(false)

  const selectTab = (tab: SetupTab) => {
    setShowSuccess(false)
    setActiveTab(tab)
  }

  const completeStep = (tab: SetupTab) => {
    if (mode !== 'first-run') return
    const nextTab = findFirstIncompleteTab({ ...status, [tab]: true })
    if (nextTab) return setActiveTab(nextTab)
    setMode('editing')
    setShowSuccess(true)
  }

  return { status, mode, activeTab, showSuccess, selectTab, completeStep }
}

export type SetupFlow = ReturnType<typeof useSetupFlow>
