import { useState, useEffect, useCallback } from 'react'

export function useCountdown(targetDate: Date | number | string) {
  const target = new Date(targetDate).getTime()

  const calcRemaining = useCallback(() => {
    const diff = target - Date.now()
    return Math.max(0, diff)
  }, [target])

  const [remaining, setRemaining] = useState(calcRemaining)

  useEffect(() => {
    if (remaining <= 0) return
    const timer = setInterval(() => {
      const r = calcRemaining()
      setRemaining(r)
      if (r <= 0) clearInterval(timer)
    }, 1000)
    return () => clearInterval(timer)
  }, [remaining, calcRemaining])

  const days = Math.floor(remaining / 86400000)
  const hours = Math.floor((remaining % 86400000) / 3600000)
  const minutes = Math.floor((remaining % 3600000) / 60000)
  const seconds = Math.floor((remaining % 60000) / 1000)

  return { remaining, days, hours, minutes, seconds, expired: remaining <= 0 }
}
