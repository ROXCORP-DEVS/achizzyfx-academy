import { useCallback } from 'react'

type HapticPattern = number | number[]

export function useHaptic() {
  const trigger = useCallback((pattern: HapticPattern = 10) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern)
    }
  }, [])

  const light = useCallback(() => trigger(10), [trigger])
  const medium = useCallback(() => trigger(20), [trigger])
  const heavy = useCallback(() => trigger([20, 40, 20]), [trigger])
  const success = useCallback(() => trigger([10, 50, 10]), [trigger])
  const error = useCallback(() => trigger([30, 80, 30, 80, 30]), [trigger])

  return { trigger, light, medium, heavy, success, error }
}
