import type { Warning } from '../types'

export function isUnread(warning: Warning): boolean {
  return warning.readAt === null
}
