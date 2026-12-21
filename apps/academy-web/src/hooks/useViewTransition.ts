import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

export function useViewTransition() {
  const navigate = useNavigate()

  const transitionTo = useCallback((to: string, options?: { replace?: boolean }) => {
    if (!document.startViewTransition) {
      navigate(to, options)
      return
    }

    document.startViewTransition(() => {
      navigate(to, options)
    })
  }, [navigate])

  return { transitionTo }
}
