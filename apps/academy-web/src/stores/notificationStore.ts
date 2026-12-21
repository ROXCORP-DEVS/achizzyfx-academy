import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export type NotificationType = 'success' | 'error' | 'warning' | 'info' | 'trade' | 'system'

export interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  timestamp: number
  read: boolean
  actionUrl?: string
  autoDismiss?: number
}

interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  queue: Notification[]
  isProcessing: boolean
  push: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void
  markRead: (id: string) => void
  markAllRead: () => void
  dismiss: (id: string) => void
  clearAll: () => void
  processQueue: () => void
}

export const useNotificationStore = create<NotificationState>()(
  devtools(
    (set, get) => ({
      notifications: [],
      unreadCount: 0,
      queue: [],
      isProcessing: false,

      push: (notification) => {
        const entry: Notification = {
          ...notification,
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          read: false,
        }

        set(
          (state) => ({ queue: [...state.queue, entry] }),
          false,
          'notification/push',
        )

        if (!get().isProcessing) {
          get().processQueue()
        }
      },

      processQueue: () => {
        set({ isProcessing: true })
        const { queue } = get()

        set(
          (state) => ({
            notifications: [...queue, ...state.notifications].slice(0, 200),
            unreadCount: state.unreadCount + queue.length,
            queue: [],
            isProcessing: false,
          }),
          false,
          'notification/processQueue',
        )
      },

      markRead: (id) =>
        set(
          (state) => ({
            notifications: state.notifications.map((n) =>
              n.id === id ? { ...n, read: true } : n,
            ),
            unreadCount: Math.max(0, state.unreadCount - 1),
          }),
          false,
          'notification/markRead',
        ),

      markAllRead: () =>
        set(
          (state) => ({
            notifications: state.notifications.map((n) => ({ ...n, read: true })),
            unreadCount: 0,
          }),
          false,
          'notification/markAllRead',
        ),

      dismiss: (id) =>
        set(
          (state) => ({
            notifications: state.notifications.filter((n) => n.id !== id),
            unreadCount: state.notifications.filter((n) => n.id !== id && !n.read).length,
          }),
          false,
          'notification/dismiss',
        ),

      clearAll: () =>
        set({ notifications: [], unreadCount: 0, queue: [] }, false, 'notification/clearAll'),
    }),
    { name: 'notification-store' },
  ),
)
