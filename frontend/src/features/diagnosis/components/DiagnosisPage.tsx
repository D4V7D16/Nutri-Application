import { useNavigate } from 'react-router'
import { useRequiredUser } from '@/features/auth'
import { ROUTES } from '@/shared/config/routes'
import { cx } from '@/shared/lib/classNames'
import { PageHeader, Pill, TabPanel, Tabs, type TabItem } from '@/shared/ui'
import { SETUP_TAB_LABELS, SETUP_TAB_ORDER, SETUP_TABS_ID_PREFIX } from '../constants'
import { useSetupFlow } from '../hooks/useSetupFlow'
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

export function DiagnosisPage() {
  const user = useRequiredUser()
  const flow = useSetupFlow()
  const navigate = useNavigate()
  const completedCount = SETUP_TAB_ORDER.filter((tab) => flow.status[tab]).length

  return (
    <section>
      <PageHeader
        eyebrow="Configuración inicial · HU-06 a HU-08"
        title="Mi diagnóstico"
        subtitle="Cuéntanos sobre tu salud, tus medidas y tu objetivo para adaptar tus recomendaciones."
        aside={<Pill>{`${completedCount} de ${SETUP_TAB_ORDER.length} completos`}</Pill>}
      />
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
          <SetupTabPanel key={flow.activeTab} userId={user.id} flow={flow} />
        )}
      </TabPanel>
    </section>
  )
}
