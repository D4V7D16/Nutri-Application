import { SETUP_TAB_ORDER } from '../constants'
import type { SetupStatus, SetupTab } from '../types'

export function findFirstIncompleteTab(status: Pick<SetupStatus, SetupTab>): SetupTab | null {
  return SETUP_TAB_ORDER.find((tab) => !status[tab]) ?? null
}
