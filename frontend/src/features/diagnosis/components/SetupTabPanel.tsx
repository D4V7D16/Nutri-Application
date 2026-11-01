import type { SetupFlow } from '../hooks/useSetupFlow'
import { ConditionsTab } from './conditions/ConditionsTab'
import { GoalTab } from './goal/GoalTab'
import { MeasurementTab } from './measurement/MeasurementTab'

interface SetupTabPanelProps {
  userId: string
  flow: SetupFlow
}

// Renders the active setup tab; each tab reports a successful save so the flow can advance.
export function SetupTabPanel({ userId, flow }: SetupTabPanelProps) {
  const { activeTab, mode, completeStep, selectTab } = flow

  if (activeTab === 'conditions') {
    return <ConditionsTab userId={userId} mode={mode} onStepSaved={() => completeStep('conditions')} />
  }
  if (activeTab === 'measurement') {
    return <MeasurementTab userId={userId} mode={mode} onStepSaved={() => completeStep('measurement')} />
  }
  return (
    <GoalTab
      userId={userId}
      mode={mode}
      onStepSaved={() => completeStep('goal')}
      onGoToMeasurement={() => selectTab('measurement')}
    />
  )
}
