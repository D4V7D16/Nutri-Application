import { useEffect, type RefObject } from 'react'

interface DismissableLayerOptions {
  isOpen: boolean
  insideRefs: readonly RefObject<HTMLElement | null>[]
  onDismiss: () => void
  onEscape?: () => void
}

function isInside(target: EventTarget | null, refs: readonly RefObject<HTMLElement | null>[]): boolean {
  return target instanceof Node && refs.some((ref) => ref.current?.contains(target))
}

// Closes a popover on pointer down outside its elements and on Escape.
export function useDismissableLayer({ isOpen, insideRefs, onDismiss, onEscape }: DismissableLayerOptions): void {
  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!isInside(event.target, insideRefs)) onDismiss()
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') (onEscape ?? onDismiss)()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, insideRefs, onDismiss, onEscape])
}
