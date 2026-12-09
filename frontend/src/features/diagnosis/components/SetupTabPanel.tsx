import type { SetupFlow } from '../hooks/useSetupFlow'
import { ConditionsTab } from './conditions/ConditionsTab'
import { GoalTab } from './goal/GoalTab'
import { MeasurementTab } from './measurement/MeasurementTab'

// Renders the active setup tab; each tab reports a successful save so the flow can advance.
export function SetupTabPanel({ flow }: { flow: SetupFlow }) {
  const { activeTab, mode, completeStep, selectTab } = flow

  if (activeTab === 'conditions') {
    return <ConditionsTab mode={mode} onStepSaved={() => completeStep('conditions')} />
  }
  if (activeTab === 'measurement') {
    return <MeasurementTab mode={mode} onStepSaved={() => completeStep('measurement')} />
  }
  return <GoalTab mode={mode} onStepSaved={() => completeStep('goal')} onGoToMeasurement={() => selectTab('measurement')} />
}
