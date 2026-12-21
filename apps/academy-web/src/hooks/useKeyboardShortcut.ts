import { useEffect, useCallback, useRef } from 'react'

export function useKeyboardShortcut(
  keys: string[],
  handler: (e: KeyboardEvent) => void,
  options: { enabled?: boolean; preventDefault?: boolean } = {},
) {
  const { enabled = true, preventDefault = false } = options
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return

      const pressed = keys.every((key) => {
        const k = key.toLowerCase()
        if (k === 'ctrl' || k === 'cmd') return e.ctrlKey || e.metaKey
        if (k === 'shift') return e.shiftKey
        if (k === 'alt') return e.altKey
        return e.key.toLowerCase() === k
      })

      if (pressed) {
        if (preventDefault) e.preventDefault()
        handlerRef.current(e)
      }
    },
    [keys, enabled, preventDefault],
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}
