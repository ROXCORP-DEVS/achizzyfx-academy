export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

type Listener = (data: unknown) => void

const PING_INTERVAL = 25_000
const PONG_TIMEOUT = 8_000
const BASE_RECONNECT = 1000
const MAX_RECONNECT = 30_000

export class SignalStream {
  private ws: WebSocket | null = null
  private listeners = new Map<string, Set<Listener>>()
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private pingTimer: ReturnType<typeof setInterval> | null = null
  private pongTimer: ReturnType<typeof setTimeout> | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 15
  private statusListeners = new Set<(status: ConnectionStatus) => void>()
  private _status: ConnectionStatus = 'disconnected'
  private cache = new Map<string, unknown>()
  private intentionalClose = false

  constructor(private url: string) {}

  get status(): ConnectionStatus {
    return this._status
  }

  getCached<T>(event: string): T | null {
    return (this.cache.get(event) as T) ?? null
  }

  private setStatus(status: ConnectionStatus) {
    this._status = status
    this.statusListeners.forEach(fn => fn(status))
  }

  connect() {
    if (this.ws?.readyState === WebSocket.OPEN) return
    this.intentionalClose = false

    this.setStatus('connecting')

    try {
      this.ws = new WebSocket(this.url)

      this.ws.onopen = () => {
        this.reconnectAttempts = 0
        this.setStatus('connected')
        this.startPingPong()
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)

          if (data.type === 'pong') {
            this.clearPongTimeout()
            return
          }

          const type = data.type || 'message'
          this.cache.set(type, data)

          const listeners = this.listeners.get(type)
          if (listeners) {
            listeners.forEach(fn => fn(data))
          }
          const allListeners = this.listeners.get('*')
          if (allListeners) {
            allListeners.forEach(fn => fn(data))
          }
        } catch { /* ignore parse errors */ }
      }

      this.ws.onclose = () => {
        this.stopPingPong()
        this.setStatus('disconnected')
        if (!this.intentionalClose) this.scheduleReconnect()
      }

      this.ws.onerror = () => {
        this.setStatus('error')
      }
    } catch {
      this.setStatus('error')
      this.scheduleReconnect()
    }
  }

  disconnect() {
    this.intentionalClose = true
    this.stopPingPong()
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    this.reconnectAttempts = this.maxReconnectAttempts
    this.ws?.close()
    this.ws = null
    this.setStatus('disconnected')
  }

  subscribe(event: string, callback: Listener) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)
  }

  unsubscribe(event: string, callback: Listener) {
    this.listeners.get(event)?.delete(callback)
  }

  onStatusChange(callback: (status: ConnectionStatus) => void) {
    this.statusListeners.add(callback)
    return () => { this.statusListeners.delete(callback) }
  }

  send(data: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    }
  }

  private startPingPong() {
    this.stopPingPong()
    this.pingTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }))
        this.pongTimer = setTimeout(() => {
          this.ws?.close()
        }, PONG_TIMEOUT)
      }
    }, PING_INTERVAL)
  }

  private stopPingPong() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer)
      this.pingTimer = null
    }
    this.clearPongTimeout()
  }

  private clearPongTimeout() {
    if (this.pongTimer) {
      clearTimeout(this.pongTimer)
      this.pongTimer = null
    }
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return

    const exponential = BASE_RECONNECT * Math.pow(2, this.reconnectAttempts)
    const jitter = Math.random() * 1000
    const delay = Math.min(exponential + jitter, MAX_RECONNECT)
    this.reconnectAttempts++

    this.reconnectTimer = setTimeout(() => {
      this.connect()
    }, delay)
  }
}

let instance: SignalStream | null = null

export function getSignalStream(): SignalStream | null {
  const feedUrl = (import.meta as any).env?.VITE_SIGNAL_FEED_URL
  if (!feedUrl) return null

  if (!instance) {
    instance = new SignalStream(feedUrl)
  }
  return instance
}
