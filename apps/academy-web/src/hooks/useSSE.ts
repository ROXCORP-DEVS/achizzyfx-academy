import { useEffect, useRef, useState, useCallback } from 'react'

interface SSEOptions<T> {
  url: string
  enabled?: boolean
  onMessage?: (data: T) => void
  onError?: (error: Event) => void
  reconnect?: boolean
}

interface SSEState<T> {
  data: T | null
  isConnected: boolean
  lastEventId: string | null
  reconnect: () => void
}

export function useSSE<T = unknown>(options: SSEOptions<T>): SSEState<T> {
  const { url, enabled = true, onMessage, onError, reconnect: autoReconnect = true } = options
  const [data, setData] = useState<T | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [lastEventId, setLastEventId] = useState<string | null>(null)
  const eventSourceRef = useRef<EventSource | null>(null)
  const onMessageRef = useRef(onMessage)
  const onErrorRef = useRef(onError)

  onMessageRef.current = onMessage
  onErrorRef.current = onError

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
    }

    const es = new EventSource(url)
    eventSourceRef.current = es

    es.onopen = () => setIsConnected(true)

    es.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data) as T
        setData(parsed)
        setLastEventId(event.lastEventId)
        onMessageRef.current?.(parsed)
      } catch { /* ignore parse errors */ }
    }

    es.onerror = (event) => {
      setIsConnected(false)
      onErrorRef.current?.(event)
      if (!autoReconnect) {
        es.close()
      }
    }
  }, [url, autoReconnect])

  const reconnectManual = useCallback(() => {
    connect()
  }, [connect])

  useEffect(() => {
    if (!enabled) return

    connect()

    return () => {
      eventSourceRef.current?.close()
      eventSourceRef.current = null
    }
  }, [enabled, connect])

  return { data, isConnected, lastEventId, reconnect: reconnectManual }
}
