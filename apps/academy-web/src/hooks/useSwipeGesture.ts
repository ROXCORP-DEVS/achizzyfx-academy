import { useRef, useCallback } from 'react'

interface SwipeHandlers {
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
}

interface SwipeOptions {
  threshold?: number
  preventScroll?: boolean
}

export function useSwipeGesture(
  handlers: SwipeHandlers,
  options: SwipeOptions = {},
) {
  const { threshold = 50, preventScroll = false } = options
  const touchStart = useRef<{ x: number; y: number } | null>(null)

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStart.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    }
  }, [])

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (preventScroll) {
      e.preventDefault()
    }
  }, [preventScroll])

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!touchStart.current) return

    const dx = e.changedTouches[0].clientX - touchStart.current.x
    const dy = e.changedTouches[0].clientY - touchStart.current.y
    const absDx = Math.abs(dx)
    const absDy = Math.abs(dy)

    if (Math.max(absDx, absDy) < threshold) {
      touchStart.current = null
      return
    }

    if (absDx > absDy) {
      if (dx > 0) handlers.onSwipeRight?.()
      else handlers.onSwipeLeft?.()
    } else {
      if (dy > 0) handlers.onSwipeDown?.()
      else handlers.onSwipeUp?.()
    }

    touchStart.current = null
  }, [handlers, threshold])

  return { onTouchStart, onTouchMove, onTouchEnd }
}
