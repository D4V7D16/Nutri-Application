import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cx } from '@/shared/lib/classNames'
import { getTabIndexForKey, tabId, tabPanelId } from '@/shared/lib/tabs'

export interface TabItem<T extends string> {
  id: T
  label: string
  status?: ReactNode
}

interface TabsProps<T extends string> {
  idPrefix: string
  label: string
  items: readonly TabItem<T>[]
  activeId: T
  onChange: (id: T) => void
}

// Accessible tablist with roving tabindex and arrow/Home/End navigation.
export function Tabs<T extends string>({ idPrefix, label, items, activeId, onChange }: TabsProps<T>) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const nextIndex = getTabIndexForKey(event.key, index, items.length)
    if (nextIndex === null) return
    event.preventDefault()
    onChange(items[nextIndex].id)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map((item, index) => {
        const isActive = item.id === activeId
        return (
          <button
            key={item.id}
            ref={(element) => {
              tabRefs.current[index] = element
            }}
            type="button"
            role="tab"
            id={tabId(idPrefix, item.id)}
            aria-controls={tabPanelId(idPrefix, item.id)}
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            className={cx('tab', isActive && 'active')}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {item.status}
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

interface TabPanelProps {
  idPrefix: string
  id: string
  children: ReactNode
}

export function TabPanel({ idPrefix, id, children }: TabPanelProps) {
  return (
    <div role="tabpanel" id={tabPanelId(idPrefix, id)} aria-labelledby={tabId(idPrefix, id)} tabIndex={0} className="tabpanel">
      {children}
    </div>
  )
}
