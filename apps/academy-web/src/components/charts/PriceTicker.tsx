import { useEffect, useRef, useState } from 'react'

interface PriceTickerProps {
  value: number
  previousValue?: number
  symbol?: string
  decimals?: number
  className?: string
}

export function PriceTicker({ value, previousValue, symbol, decimals = 2, className = '' }: PriceTickerProps) {
  const [flash, setFlash] = useState<'up' | 'down' | null>(null)
  const prevRef = useRef(previousValue ?? value)

  useEffect(() => {
    if (value > prevRef.current) {
      setFlash('up')
    } else if (value < prevRef.current) {
      setFlash('down')
    }

    const timer = setTimeout(() => setFlash(null), 300)
    prevRef.current = value

    return () => clearTimeout(timer)
  }, [value])

  const flashClass = flash === 'up'
    ? 'animate-[tickFlashUp_300ms_ease-out]'
    : flash === 'down'
      ? 'animate-[tickFlashDown_300ms_ease-out]'
      : ''

  return (
    <span className={`inline-flex items-baseline gap-1.5 font-mono tabular-nums ${className}`}>
      {symbol && <span className="text-xs text-[var(--text-tertiary)] font-sans">{symbol}</span>}
      <span className={`font-semibold ${flashClass}`}>
        {value.toFixed(decimals)}
      </span>
    </span>
  )
}
