import { useEffect, useRef, useState } from 'react'
import { getSignalStream, type ConnectionStatus } from '@/lib/realtime'

export function useSignalStream<T = unknown>(
  event: string,
  callback?: (data: T) => void,
) {
  const [latestData, setLatestData] = useState<T | null>(null)
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  useEffect(() => {
    const stream = getSignalStream()
    if (!stream) return

    const handler = (data: unknown) => {
      const typed = data as T
      setLatestData(typed)
      callbackRef.current?.(typed)
    }

    stream.subscribe(event, handler)
    stream.connect()

    return () => {
      stream.unsubscribe(event, handler)
    }
  }, [event])

  return latestData
}

export function useConnectionStatus(): ConnectionStatus {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')

  useEffect(() => {
    const stream = getSignalStream()
    if (!stream) return

    setStatus(stream.status)
    const unsub = stream.onStatusChange(setStatus)
    stream.connect()
    return () => { unsub() }
  }, [])

  return status
}
