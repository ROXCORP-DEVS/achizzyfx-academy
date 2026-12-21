import { useEffect, useRef, useState, useCallback } from 'react'

interface PricePoint {
  symbol: string
  price: number
  timestamp: number
}

interface UsePriceStreamOptions {
  symbols?: string[]
  enabled?: boolean
}

export function usePriceStream(options: UsePriceStreamOptions = {}) {
  const { symbols = ['XAUUSD'], enabled = true } = options
  const [prices, setPrices] = useState<Record<string, PricePoint>>({})
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const connect = useCallback(() => {
    if (!enabled) return

    const feedUrl = (import.meta as any).env?.VITE_SIGNAL_FEED_URL
    if (!feedUrl) return

    try {
      const ws = new WebSocket(feedUrl)
      wsRef.current = ws

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as PricePoint
          if (symbols.includes(data.symbol)) {
            setPrices((prev) => ({ ...prev, [data.symbol]: data }))
          }
        } catch { /* ignore parse errors */ }
      }

      ws.onclose = () => {
        reconnectTimer.current = setTimeout(connect, 5000)
      }

      ws.onerror = () => {
        ws.close()
      }
    } catch {
      reconnectTimer.current = setTimeout(connect, 5000)
    }
  }, [enabled, symbols.join(',')])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connect])

  return prices
}
