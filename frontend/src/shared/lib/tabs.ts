const KEY_OFFSETS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

// Index reached by an arrow/Home/End key, wrapping around; null for any other key.
export function getTabIndexForKey(key: string, currentIndex: number, count: number): number | null {
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  const offset = KEY_OFFSETS[key]
  return offset === undefined ? null : (currentIndex + offset + count) % count
}

export function tabId(idPrefix: string, id: string): string {
  return `${idPrefix}-tab-${id}`
}

export function tabPanelId(idPrefix: string, id: string): string {
  return `${idPrefix}-panel-${id}`
}
