import { useEffect, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react'

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  if (
    target.closest(
      'input, textarea, select, dialog[open], [contenteditable="true"], [contenteditable=""]',
    )
  ) {
    return true
  }
  return target instanceof HTMLElement && target.isContentEditable
}

export function shouldIgnoreShortcutEvent(
  event: KeyboardEvent | ReactKeyboardEvent,
  opts?: { allowAltGr?: boolean },
): boolean {
  const native = 'nativeEvent' in event ? event.nativeEvent : event
  const isAltGr =
    !!opts?.allowAltGr &&
    ((typeof event.getModifierState === 'function' && event.getModifierState('AltGraph')) ||
      (event.ctrlKey && event.altKey))

  if (
    event.defaultPrevented ||
    event.repeat ||
    native.isComposing ||
    event.metaKey ||
    event.shiftKey ||
    (!isAltGr && (event.ctrlKey || event.altKey))
  ) {
    return true
  }
  return isEditableTarget(event.target)
}

export function useSlashSearchShortcut(inputRef: RefObject<HTMLInputElement | null>): void {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== '/') return
      if (shouldIgnoreShortcutEvent(e, { allowAltGr: true })) return
      if (isEditableTarget(document.activeElement)) return
      const input = inputRef.current
      if (!input || input.disabled || input.closest('[hidden]')) return
      if (typeof input.checkVisibility === 'function' && !input.checkVisibility()) return
      e.preventDefault()
      e.stopPropagation()
      input.focus()
    }
    window.addEventListener('keydown', onKey, { capture: true })
    return () => window.removeEventListener('keydown', onKey, { capture: true })
  }, [inputRef])
}
