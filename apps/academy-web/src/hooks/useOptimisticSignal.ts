import { useTransition, useCallback } from 'react'

export function useOptimisticSignal<T>(initialValue: T, updateFn: (prev: T, next: T) => T) {
  const [isPending, startTransition] = useTransition()

  const setOptimistic = useCallback((next: T) => {
    startTransition(() => {
      updateFn(initialValue, next)
    })
  }, [initialValue, updateFn, startTransition])

  return { isPending, setOptimistic }
}
