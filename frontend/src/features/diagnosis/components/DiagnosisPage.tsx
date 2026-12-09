import { useNavigate } from 'react-router'
import { QueryFallback } from '@/shared/api'
import { ROUTES } from '@/shared/config/routes'
import { cx } from '@/shared/lib/classNames'
import { PageHeader, Pill, TabPanel, Tabs, type TabItem } from '@/shared/ui'
import { DIAGNOSIS_MESSAGES, SETUP_TAB_LABELS, SETUP_TAB_ORDER, SETUP_TABS_ID_PREFIX } from '../constants'
import { useSetupFlow } from '../hooks/useSetupFlow'
import { useSetupStatus } from '../hooks/useSetupStatus'
import type { SetupStatus, SetupTab } from '../types'
import { SetupCompleteCard } from './SetupCompleteCard'
import { SetupTabPanel } from './SetupTabPanel'

function StepStatus({ complete }: { complete: boolean }) {
  return (
    <>
      <span className={cx('tab-status', complete && 'complete')} aria-hidden="true">
        {complete ? '✓' : '○'}
      </span>
      <span className="sr-only">{complete ? 'Completo: ' : 'Pendiente: '}</span>
    </>
  )
}

function buildTabItems(status: SetupStatus): TabItem<SetupTab>[] {
  return SETUP_TAB_ORDER.map((tab) => ({ id: tab, label: SETUP_TAB_LABELS[tab], status: <StepStatus complete={status[tab]} /> }))
}

function DiagnosisHeader({ status }: { status: SetupStatus | undefined }) {
  const completedCount = status ? SETUP_TAB_ORDER.filter((tab) => status[tab]).length : null
  return (
    <PageHeader
      eyebrow="Configuración inicial"
      title="Mi diagnóstico"
      subtitle="Cuéntanos sobre tu salud, tus medidas y tu objetivo para adaptar tus recomendaciones."
      aside={completedCount !== null && <Pill>{`${completedCount} de ${SETUP_TAB_ORDER.length} completos`}</Pill>}
    />
  )
}

// Mounted once the status is loaded, so the flow can start on the first incomplete tab.
function SetupWizard({ status }: { status: SetupStatus }) {
  const flow = useSetupFlow(status)
  const navigate = useNavigate()

  return (
    <>
      <Tabs
        idPrefix={SETUP_TABS_ID_PREFIX}
        label="Secciones del diagnóstico"
        items={buildTabItems(flow.status)}
        activeId={flow.activeTab}
        onChange={flow.selectTab}
      />
      <TabPanel idPrefix={SETUP_TABS_ID_PREFIX} id={flow.activeTab}>
        {flow.showSuccess ? (
          <SetupCompleteCard onGoToPlan={() => void navigate(ROUTES.plan)} />
        ) : (
          <SetupTabPanel key={flow.activeTab} flow={flow} />
        )}
      </TabPanel>
    </>
  )
}

export function DiagnosisPage() {
  const setupStatus = useSetupStatus()

  return (
    <section>
      <DiagnosisHeader status={setupStatus.data} />
      {setupStatus.data ? (
        <SetupWizard status={setupStatus.data} />
      ) : (
        <QueryFallback queries={[setupStatus]} loadingLabel={DIAGNOSIS_MESSAGES.loadingSetup} />
      )}
    </section>
  )
}
