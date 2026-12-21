import { useCallback } from 'react'

export function useSchedulerYield() {
  const yieldToMain = useCallback(async () => {
    const scheduler = (window as any).scheduler
    if (scheduler?.yield) {
      await scheduler.yield()
    } else {
      await new Promise(resolve => setTimeout(resolve, 0))
    }
  }, [])

  return { yieldToMain }
}
