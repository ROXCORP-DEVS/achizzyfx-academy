---
name: react-state-management
description: Master modern React state management with Zustand v5, TanStack Query v5, and TanStack Table v8. Use when setting up global state, managing server state, building data tables, or architecting state for trading/admin dashboards.
---

# React State Management

Comprehensive guide to modern React state management using Zustand v5 for client state, TanStack Query v5 for server state, and TanStack Table v8 for data grids. Covers real-world patterns for trading platforms and admin dashboards.

## Do not use this skill when

- The task is unrelated to React state management
- The project uses a different framework (Vue, Svelte, Angular)
- You need a different domain or tool outside this scope

## Instructions

- Clarify goals, constraints, and required inputs.
- Apply relevant best practices and validate outcomes.
- Provide actionable steps and verification.
- Prefer Zustand v5 + TanStack Query v5 as the default stack for both AegisBot and AchizzyFX Academy.

## Use this skill when

- Setting up global state management in a React app
- Building stores with Zustand v5 (persist, devtools, slices)
- Managing server state with TanStack Query v5
- Building data tables with TanStack Table v8
- Implementing optimistic updates with rollback
- Architecting auth stores with JWT persistence
- Building notification systems with queue management
- Implementing real-time data polling patterns
- Building admin dashboard state management
- Separating server state (React Query) from client state (Zustand)
- Debugging state-related issues

## Core Concepts

### 1. State Categories

| Type | Description | Solution |
|------|-------------|----------|
| **Local State** | Component-specific, UI state | useState, useReducer |
| **Client Global State** | Shared UI/app state across components | Zustand v5 |
| **Server State** | Remote data, caching, sync | TanStack Query v5 |
| **URL State** | Route parameters, search params | React Router, nuqs |
| **Form State** | Input values, validation | React Hook Form |
| **Table State** | Sorting, filtering, pagination | TanStack Table v8 |

### 2. Selection Criteria

```
Client-side global state    -> Zustand v5
Server data fetching/caching -> TanStack Query v5
Complex data tables          -> TanStack Table v8
Simple component state       -> useState / useReducer
URL-driven state             -> React Router search params
```

### 3. The Golden Rule: Server State vs Client State

```
Server State (TanStack Query)        Client State (Zustand)
- Users, posts, trades               - UI preferences (sidebar, theme)
- API responses, lists               - Auth tokens (persisted)
- Anything from a database           - Notification queue
- Anything that can be refetched     - Modal/dialog visibility
                                     - Form wizard steps
```

Never store server data in Zustand. Never store UI state in React Query.

---

## Zustand v5 Patterns

### Pattern 1: Basic Store with TypeScript Generics

```typescript
// store/useCounterStore.ts
import { create } from 'zustand'

interface CounterState {
  count: number
  increment: () => void
  decrement: () => void
  reset: () => void
}

export const useCounterStore = create<CounterState>()((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  reset: () => set({ count: 0 }),
}))

// Usage - selective subscription prevents unnecessary re-renders
function Counter() {
  const count = useCounterStore((s) => s.count)
  const increment = useCounterStore((s) => s.increment)
  return <button onClick={increment}>{count}</button>
}
```

### Pattern 2: Persist Middleware with partialize (Auth Store)

The canonical pattern for JWT auth with localStorage persistence, used in AchizzyFX Academy:

```typescript
// store/useAuthStore.ts
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { authApi } from '@/lib/api'

interface User {
  id: string
  email: string
  fullName: string
  role: 'admin' | 'trader' | 'user'
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, fullName: string, deviceFingerprint: string) => Promise<void>
  logout: () => void
  hydrate: () => Promise<void>
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email, fullName, deviceFingerprint) => {
        const response = await authApi.login({ email, fullName, deviceFingerprint })
        set({
          user: response.user,
          token: response.token,
          isAuthenticated: true,
        })
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
        // Clear any cached server state
        queryClient.clear()
      },

      hydrate: async () => {
        const { token } = get()
        if (!token) return
        try {
          const user = await authApi.verifyToken(token)
          set({ user, isAuthenticated: true })
        } catch {
          // Token expired or invalid
          get().logout()
        }
      },
    }),
    {
      name: 'achizzyfx-auth',
      // Only persist token and user, NOT functions or transient state
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    }
  )
)

// Selector hooks for clean access
export const useUser = () => useAuth((s) => s.user)
export const useIsAuthenticated = () => useAuth((s) => s.isAuthenticated)
export const useAuthToken = () => useAuth((s) => s.token)
```

### Pattern 3: Devtools Middleware

```typescript
// store/useUIStore.ts
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

interface UIState {
  sidebarOpen: boolean
  activeModal: string | null
  theme: 'light' | 'dark'
  toggleSidebar: () => void
  openModal: (id: string) => void
  closeModal: () => void
  setTheme: (theme: 'light' | 'dark') => void
}

export const useUIStore = create<UIState>()(
  devtools(
    (set) => ({
      sidebarOpen: true,
      activeModal: null,
      theme: 'light',
      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen }), false, 'ui/toggleSidebar'),
      openModal: (id) => set({ activeModal: id }, false, 'ui/openModal'),
      closeModal: () => set({ activeModal: null }, false, 'ui/closeModal'),
      setTheme: (theme) => set({ theme }, false, 'ui/setTheme'),
    }),
    { name: 'ui-store' } // Shows in Redux DevTools
  )
)
```

### Pattern 4: Combining persist + devtools Middleware

```typescript
// store/useSettingsStore.ts
import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

interface SettingsState {
  notifications: { email: boolean; push: boolean; sms: boolean }
  trading: { defaultLeverage: number; riskAlert: boolean }
  setNotificationPref: (key: string, value: boolean) => void
  setTradingPref: (key: string, value: unknown) => void
}

export const useSettingsStore = create<SettingsState>()(
  devtools(
    persist(
      (set) => ({
        notifications: { email: true, push: true, sms: false },
        trading: { defaultLeverage: 10, riskAlert: true },
        setNotificationPref: (key, value) =>
          set(
            (state) => ({
              notifications: { ...state.notifications, [key]: value },
            }),
            false,
            'settings/setNotificationPref'
          ),
        setTradingPref: (key, value) =>
          set(
            (state) => ({
              trading: { ...state.trading, [key]: value },
            }),
            false,
            'settings/setTradingPref'
          ),
      }),
      {
        name: 'app-settings',
        partialize: (state) => ({
          notifications: state.notifications,
          trading: state.trading,
        }),
      }
    ),
    { name: 'settings-store' }
  )
)
```

### Pattern 5: Slices Pattern for Scalable Stores

When a single store grows large, split it into slices that share the same store:

```typescript
// store/slices/createAuthSlice.ts
import { type StateCreator } from 'zustand'

export interface AuthSlice {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const createAuthSlice: StateCreator<
  AppStore, // The combined store type
  [['zustand/persist', unknown], ['zustand/devtools', unknown]],
  [],
  AuthSlice
> = (set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  login: async (email, password) => {
    const res = await api.login({ email, password })
    set({ user: res.user, token: res.token, isAuthenticated: true })
  },
  logout: () => {
    set({ user: null, token: null, isAuthenticated: false })
    // Cross-slice access: clear cart on logout
    get().clearCart()
  },
})

// store/slices/createCartSlice.ts
import { type StateCreator } from 'zustand'

export interface CartSlice {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (id: string) => void
  clearCart: () => void
  total: () => number
}

export const createCartSlice: StateCreator<
  AppStore,
  [['zustand/persist', unknown], ['zustand/devtools', unknown]],
  [],
  CartSlice
> = (set, get) => ({
  items: [],
  addItem: (item) => set((state) => ({ items: [...state.items, item })), false, 'cart/addItem'),
  removeItem: (id) =>
    set((state) => ({ items: state.items.filter((i) => i.id !== id) }), false, 'cart/removeItem'),
  clearCart: () => set({ items: [] }, false, 'cart/clearCart'),
  total: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
})

// store/index.ts
import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { createAuthSlice, type AuthSlice } from './slices/createAuthSlice'
import { createCartSlice, type CartSlice } from './slices/createCartSlice'

// Combined type
type AppStore = AuthSlice & CartSlice

export const useAppStore = create<AppStore>()(
  devtools(
    persist(
      (...args) => ({
        ...createAuthSlice(...args),
        ...createCartSlice(...args),
      }),
      {
        name: 'app-store',
        partialize: (state) => ({
          // Only persist auth tokens and cart items
          token: state.token,
          user: state.user,
          items: state.items,
        }),
      }
    ),
    { name: 'app-store' }
  )
)

// Selective subscription hooks
export const useUser = () => useAppStore((s) => s.user)
export const useCart = () => useAppStore((s) => s.items)
export const useCartTotal = () => useAppStore((s) => s.total())
```

### Pattern 6: Multiple Stores vs Single Store

**Use multiple stores** when domains are independent (recommended for most apps):

```typescript
// Each store is independent - no cross-store dependencies
export const useSidebarStore = create<SidebarState>()(
  devtools((set) => ({
    isOpen: true,
    width: 280,
    toggle: () => set((s) => ({ isOpen: !s.isOpen }), false, 'sidebar/toggle'),
    setWidth: (width) => set({ width }, false, 'sidebar/setWidth'),
  }), { name: 'sidebar-store' })
)

export const useNotificationStore = create<NotificationState>()(
  devtools((set, get) => ({
    notifications: [],
    unreadCount: 0,
    add: (notification) =>
      set(
        (state) => ({
          notifications: [notification, ...state.notifications].slice(0, 100),
          unreadCount: state.unreadCount + 1,
        }),
        false,
        'notification/add'
      ),
    markRead: (id) =>
      set(
        (state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
          unreadCount: state.notifications.filter((n) => !n.read && n.id !== id).length,
        }),
        false,
        'notification/markRead'
      ),
    clearAll: () => set({ notifications: [], unreadCount: 0 }, false, 'notification/clearAll'),
  }), { name: 'notification-store' })
)
```

**Cross-store communication** (when stores need to interact):

```typescript
// Option A: Call actions from another store directly (preferred)
import { useAuth } from './useAuthStore'
import { useNotificationStore } from './useNotificationStore'

// In a component or event handler:
function handleLogout() {
  useAuth.getState().logout()
  useNotificationStore.getState().clearAll()
}

// Option B: Subscribe to store changes
const unsubscribe = useAuth.subscribe((state) => {
  if (!state.isAuthenticated) {
    useNotificationStore.getState().clearAll()
  }
})
```

### Pattern 7: Notification Store with Queue (AegisBot Pattern)

```typescript
// store/useNotificationStore.ts
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

type NotificationType = 'success' | 'error' | 'warning' | 'info' | 'trade' | 'system'

interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  timestamp: number
  read: boolean
  actionUrl?: string
}

interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  queue: Notification[]
  isProcessing: boolean

  // Actions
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

        // Queue for batched processing (prevents UI thrashing)
        set(
          (state) => ({
            queue: [...state.queue, entry],
          }),
          false,
          'notification/push'
        )

        // Auto-process queue
        if (!get().isProcessing) {
          get().processQueue()
        }
      },

      processQueue: () => {
        set({ isProcessing: true })
        const { queue } = get()

        // Batch: move queue items into notifications
        set(
          (state) => ({
            notifications: [...queue, ...state.notifications].slice(0, 200),
            unreadCount: state.unreadCount + queue.length,
            queue: [],
            isProcessing: false,
          }),
          false,
          'notification/processQueue'
        )
      },

      markRead: (id) =>
        set(
          (state) => ({
            notifications: state.notifications.map((n) =>
              n.id === id ? { ...n, read: true } : n
            ),
            unreadCount: Math.max(0, state.unreadCount - 1),
          }),
          false,
          'notification/markRead'
        ),

      markAllRead: () =>
        set(
          (state) => ({
            notifications: state.notifications.map((n) => ({ ...n, read: true })),
            unreadCount: 0,
          }),
          false,
          'notification/markAllRead'
        ),

      dismiss: (id) =>
        set(
          (state) => ({
            notifications: state.notifications.filter((n) => n.id !== id),
            unreadCount: state.notifications.filter((n) => n.id !== id && !n.read).length,
          }),
          false,
          'notification/dismiss'
        ),

      clearAll: () =>
        set({ notifications: [], unreadCount: 0, queue: [] }, false, 'notification/clearAll'),
    }),
    { name: 'notification-store' }
  )
)
```

---

## TanStack Query v5 Patterns

### Pattern 8: Query Key Factories (Hierarchical Key Management)

```typescript
// lib/query-keys.ts
// Hierarchical query key factory - prevents key collisions and enables granular invalidation

export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    user: () => [...queryKeys.auth.all, 'user'] as const,
    session: () => [...queryKeys.auth.all, 'session'] as const,
  },

  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (filters: UserFilters) => [...queryKeys.users.lists(), filters] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.users.details(), id] as const,
    profile: (id: string) => [...queryKeys.users.all, 'profile', id] as const,
  },

  trades: {
    all: ['trades'] as const,
    lists: () => [...queryKeys.trades.all, 'list'] as const,
    list: (filters: TradeFilters) => [...queryKeys.trades.lists(), filters] as const,
    details: () => [...queryKeys.trades.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.trades.details(), id] as const,
    history: (userId: string) => [...queryKeys.trades.all, 'history', userId] as const,
    open: () => [...queryKeys.trades.all, 'open'] as const,
    closed: () => [...queryKeys.trades.all, 'closed'] as const,
  },

  dashboard: {
    all: ['dashboard'] as const,
    stats: () => [...queryKeys.dashboard.all, 'stats'] as const,
    chart: (timeframe: string) => [...queryKeys.dashboard.all, 'chart', timeframe] as const,
    recentActivity: () => [...queryKeys.dashboard.all, 'activity'] as const,
  },
} as const
```

### Pattern 9: useQuery with staleTime and gcTime

```typescript
// hooks/useUsers.ts
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { api } from '@/lib/api'

// List with filters
export function useUsers(filters: UserFilters) {
  return useQuery({
    queryKey: queryKeys.users.list(filters),
    queryFn: () => api.users.list(filters),
    staleTime: 5 * 60 * 1000,    // Data fresh for 5 min - no refetch on remount
    gcTime: 30 * 60 * 1000,      // Keep in cache 30 min after unmount (was cacheTime)
    placeholderData: (prev) => prev, // Keep old data while refetching
  })
}

// Single user detail
export function useUser(id: string) {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => api.users.getById(id),
    enabled: !!id,                 // Don't fetch if no id
    staleTime: 10 * 60 * 1000,    // User data fresh for 10 min
  })
}

// Dashboard stats - shorter stale time for real-time feel
export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats(),
    queryFn: () => api.dashboard.getStats(),
    staleTime: 30 * 1000,         // Fresh for 30 seconds
    refetchInterval: 60 * 1000,   // Auto-refetch every 60 seconds
    gcTime: 5 * 60 * 1000,
  })
}
```

### Pattern 10: useMutation with Optimistic Updates and Rollback

```typescript
// hooks/useTradeMutations.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { api } from '@/lib/api'
import type { Trade, TradeFilters } from '@/types'

// Create trade with optimistic update
export function useCreateTrade() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateTradeInput) => api.trades.create(data),

    onMutate: async (newTrade) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.trades.all })

      // Snapshot current cache
      const previousTrades = queryClient.getQueriesData({ queryKey: queryKeys.trades.lists() })

      // Optimistically add the new trade to all list queries
      queryClient.setQueriesData(
        { queryKey: queryKeys.trades.lists() },
        (old: Trade[] | undefined) => {
          if (!old) return old
          return [{ ...newTrade, id: 'temp-' + Date.now(), status: 'pending' } as Trade, ...old]
        }
      )

      return { previousTrades }
    },

    onError: (err, newTrade, context) => {
      // Rollback to previous data on error
      if (context?.previousTrades) {
        for (const [queryKey, data] of context.previousTrades) {
          queryClient.setQueriesData({ queryKey }, data)
        }
      }

      // Push error notification
      useNotificationStore.getState().push({
        type: 'error',
        title: 'Trade Failed',
        message: err.message,
      })
    },

    onSettled: () => {
      // Always refetch after mutation to sync with server
      queryClient.invalidateQueries({ queryKey: queryKeys.trades.all })
    },
  })
}

// Update trade
export function useUpdateTrade() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Trade> }) =>
      api.trades.update(id, data),

    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.trades.detail(id) })

      const previousTrade = queryClient.getQueryData(queryKeys.trades.detail(id))

      // Optimistically update the detail
      queryClient.setQueryData(queryKeys.trades.detail(id), (old: Trade | undefined) => {
        if (!old) return old
        return { ...old, ...data }
      })

      return { previousTrade }
    },

    onError: (err, { id }, context) => {
      // Rollback
      if (context?.previousTrade) {
        queryClient.setQueryData(queryKeys.trades.detail(id), context.previousTrade)
      }
    },

    onSettled: (_, __, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.trades.detail(id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.trades.lists() })
    },
  })
}

// Close trade - invalidates both open and list queries
export function useCloseTrade() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.trades.close(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.trades.all })
      useNotificationStore.getState().push({
        type: 'success',
        title: 'Trade Closed',
        message: 'Position has been closed successfully',
      })
    },
  })
}
```

### Pattern 11: useInfiniteQuery for Paginated Lists

```typescript
// hooks/useTradesInfinite.ts
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { api } from '@/lib/api'

interface PaginatedResponse<T> {
  data: T[]
  nextCursor: string | null
  hasMore: boolean
}

export function useTradesInfinite(filters: TradeFilters) {
  return useInfiniteQuery({
    queryKey: [...queryKeys.trades.list(filters), 'infinite'],
    queryFn: ({ pageParam }) =>
      api.trades.list({ ...filters, cursor: pageParam, limit: 20 }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 2 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  })
}

// Usage in component
function TradeList({ filters }: { filters: TradeFilters }) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useTradesInfinite(filters)

  if (isLoading) return <TradeListSkeleton />

  const trades = data?.pages.flatMap((page) => page.data) ?? []

  return (
    <div>
      {trades.map((trade) => (
        <TradeRow key={trade.id} trade={trade} />
      ))}
      {hasNextPage && (
        <button
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? 'Loading...' : 'Load More'}
        </button>
      )}
    </div>
  )
}
```

### Pattern 12: Prefetching Strategies

```typescript
// Prefetch on hover - detail view
function TradeRow({ trade }: { trade: Trade }) {
  const queryClient = useQueryClient()

  const prefetch = () => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.trades.detail(trade.id),
      queryFn: () => api.trades.getById(trade.id),
      staleTime: 5 * 60 * 1000,
    })
  }

  return (
    <div onMouseEnter={prefetch} onFocus={prefetch}>
      <Link to={`/trades/${trade.id}`}>
        <TradeSummary trade={trade} />
      </Link>
    </div>
  )
}

// Prefetch next page for infinite lists
function usePrefetchNextPage(filters: TradeFilters, currentCursor: string | null) {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!currentCursor) return
    queryClient.prefetchInfiniteQuery({
      queryKey: [...queryKeys.trades.list(filters), 'infinite'],
      queryFn: ({ pageParam }) =>
        api.trades.list({ ...filters, cursor: pageParam, limit: 20 }),
      initialPageParam: currentCursor,
      pages: 1,
    })
  }, [currentCursor, filters, queryClient])
}

// Prefetch dashboard data on route approach
function usePrefetchDashboard() {
  const queryClient = useQueryClient()

  useEffect(() => {
    // Prefetch stats and chart data before user navigates
    queryClient.prefetchQuery({
      queryKey: queryKeys.dashboard.stats(),
      queryFn: () => api.dashboard.getStats(),
    })
    queryClient.prefetchQuery({
      queryKey: queryKeys.dashboard.chart('24h'),
      queryFn: () => api.dashboard.getChart('24h'),
    })
  }, [queryClient])
}
```

### Pattern 13: Real-Time Data Polling with React Query

```typescript
// hooks/useLivePrice.ts
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

// Live price polling - refetches every 2 seconds
export function useLivePrice(symbol: string) {
  return useQuery({
    queryKey: ['prices', symbol],
    queryFn: () => api.prices.get(symbol),
    staleTime: 0,                // Always consider stale
    refetchInterval: 2000,       // Poll every 2 seconds
    refetchIntervalInBackground: false, // Pause when tab is hidden
  })
}

// Open positions with periodic refresh
export function useOpenPositions() {
  return useQuery({
    queryKey: queryKeys.trades.open(),
    queryFn: () => api.trades.getOpen(),
    staleTime: 5 * 1000,         // Fresh for 5 seconds
    refetchInterval: 10_000,     // Refetch every 10 seconds
  })
}

// Conditional polling - faster when market is open
export function useMarketData(symbol: string, isMarketOpen: boolean) {
  return useQuery({
    queryKey: ['market', symbol],
    queryFn: () => api.market.getData(symbol),
    staleTime: isMarketOpen ? 1000 : 30_000,
    refetchInterval: isMarketOpen ? 3000 : 60_000,
  })
}
```

---

## TanStack Table v8 Patterns

### Pattern 14: Column Definitions with Sorting and Filtering

```typescript
// components/trades/columns.tsx
import { createColumnHelper, type ColumnDef } from '@tanstack/react-table'
import { Trade, TradeStatus } from '@/types'

const columnHelper = createColumnHelper<Trade>()

export const tradeColumns: ColumnDef<Trade, any>[] = [
  columnHelper.accessor('symbol', {
    header: ({ column }) => (
      <SortableHeader column={column} label="Symbol" />
    ),
    cell: ({ getValue }) => (
      <span className="font-mono font-bold">{getValue()}</span>
    ),
    filterFn: 'includesString',
  }),

  columnHelper.accessor('side', {
    header: 'Side',
    cell: ({ getValue }) => (
      <Badge variant={getValue() === 'buy' ? 'success' : 'danger'}>
        {getValue().toUpperCase()}
      </Badge>
    ),
    filterFn: 'equalsString',
    enableSorting: false,
  }),

  columnHelper.accessor('entryPrice', {
    header: ({ column }) => <SortableHeader column={column} label="Entry" />,
    cell: ({ getValue }) => (
      <span className="font-mono">${getValue().toFixed(2)}</span>
    ),
    sortingFn: 'basic',
  }),

  columnHelper.accessor('pnl', {
    header: ({ column }) => <SortableHeader column={column} label="P&L" />,
    cell: ({ getValue }) => {
      const pnl = getValue()
      return (
        <span className={cn('font-mono', pnl >= 0 ? 'text-green-500' : 'text-red-500')}>
          {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}%
        </span>
      )
    },
    sortingFn: (rowA, rowB) => rowA.original.pnl - rowB.original.pnl,
  }),

  columnHelper.accessor('status', {
    header: 'Status',
    cell: ({ getValue }) => <StatusBadge status={getValue()} />,
    filterFn: (row, id, filterValue) => {
      if (filterValue === 'all') return true
      return row.getValue(id) === filterValue
    },
  }),

  columnHelper.accessor('openedAt', {
    header: ({ column }) => <SortableHeader column={column} label="Opened" />,
    cell: ({ getValue }) => formatRelativeTime(getValue()),
    sortingFn: 'datetime',
  }),
]

// Sortable header component
function SortableHeader({ column, label }: { column: any; label: string }) {
  const isSorted = column.getIsSorted()
  return (
    <button onClick={column.getToggleSortingHandler()} className="flex items-center gap-1">
      {label}
      {isSorted === 'asc' && <ChevronUp size={14} />}
      {isSorted === 'desc' && <ChevronDown size={14} />}
    </button>
  )
}
```

### Pattern 15: Data Table with Server-Side Pagination

```typescript
// components/trades/TradeTable.tsx
import { useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table'
import { useTrades } from '@/hooks/useTrades'
import { tradeColumns } from './columns'

export function TradeTable() {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })

  const { data, isLoading, isFetching } = useTrades({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    sortBy: sorting[0]?.id,
    sortDir: sorting[0]?.desc ? 'desc' : 'asc',
    filters: columnFilters.reduce((acc, f) => ({ ...acc, [f.id]: f.value }), {}),
  })

  const table = useReactTable({
    columns: tradeColumns,
    data: data?.items ?? [],
    state: { sorting, columnFilters, pagination },
    manualPagination: true,       // Server-side pagination
    manualSorting: true,          // Server-side sorting
    manualFiltering: true,        // Server-side filtering
    pageCount: data?.totalPages ?? -1,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div>
      {/* Global filter */}
      <input
        value={table.getState().globalFilter ?? ''}
        onChange={(e) => table.setGlobalFilter(e.target.value)}
        placeholder="Search trades..."
      />

      {/* Table */}
      <table>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination controls */}
      <div className="flex items-center justify-between">
        <span>
          Page {pagination.pageIndex + 1} of {table.getPageCount()}
        </span>
        <div className="flex gap-2">
          <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            Previous
          </button>
          <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Next
          </button>
        </div>
      </div>

      {isFetching && <span className="text-sm text-muted">Refreshing...</span>}
    </div>
  )
}
```

### Pattern 16: Virtual Row Rendering for Large Datasets

```typescript
// components/OrderBook.tsx
import { useMemo, useRef } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useOrderBook } from '@/hooks/useOrderBook'

export function OrderBook() {
  const { data: orders } = useOrderBook()
  const parentRef = useRef<HTMLDivElement>(null)

  const columns = useMemo(
    () => [
      { accessorKey: 'price', header: 'Price', cell: (info: any) => <PriceCell value={info.getValue()} /> },
      { accessorKey: 'size', header: 'Size' },
      { accessorKey: 'total', header: 'Total' },
    ],
    []
  )

  const table = useReactTable({
    columns,
    data: orders ?? [],
    getCoreRowModel: getCoreRowModel(),
  })

  const { rows } = table.getRowModel()

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 32, // Row height in pixels
    overscan: 10,           // Render 10 extra rows above/below viewport
  })

  return (
    <div ref={parentRef} className="h-[600px] overflow-auto">
      <table>
        <thead className="sticky top-0 bg-background">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          <tr>
            <td colSpan={columns.length} style={{ height: `${virtualizer.getTotalSize()}px`, padding: 0 }}>
              <table>
                <tbody>
                  {virtualizer.getVirtualItems().map((virtualRow) => {
                    const row = rows[virtualRow.index]
                    return (
                      <tr
                        key={row.id}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          transform: `translateY(${virtualRow.start}px)`,
                          height: `${virtualRow.size}px`,
                        }}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <td key={cell.id}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
```

---

## Real-World Patterns for Trading/Admin Apps

### Pattern 17: Admin Dashboard State Architecture

```typescript
// Architecture overview:
//
// Zustand stores (client state):
//   useAuth         - JWT, user, login/logout (persisted)
//   useUIStore      - sidebar, modals, theme (devtools)
//   useNotification - notification queue (devtools)
//
// TanStack Query (server state):
//   useDashboardStats()   - KPIs, revenue, user counts
//   useRecentActivity()   - latest transactions/events
//   useAdminUsers()       - user management table
//   useAdminTrades()      - trade management table
//
// TanStack Table (table state):
//   User management table - sorting, filtering, pagination
//   Trade management table - sorting, filtering, pagination

// hooks/useDashboard.ts
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { api } from '@/lib/api'

export function useDashboardOverview() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats(),
    queryFn: () => api.dashboard.getOverview(),
    staleTime: 30 * 1000,
    refetchInterval: 60_000, // Refresh every minute
  })
}

export function useRecentActivity(limit = 10) {
  return useQuery({
    queryKey: queryKeys.dashboard.recentActivity(),
    queryFn: () => api.dashboard.getRecentActivity(limit),
    staleTime: 15 * 1000,
    refetchInterval: 30_000, // Refresh every 30 seconds
  })
}

// pages/Dashboard.tsx
export function DashboardPage() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const { data: stats, isLoading: statsLoading } = useDashboardOverview()
  const { data: activity } = useRecentActivity()

  if (statsLoading) return <DashboardSkeleton />

  return (
    <div className={cn('flex', sidebarOpen && 'ml-[280px]')}>
      <main className="flex-1 p-6">
        <StatsGrid stats={stats} />
        <div className="grid grid-cols-2 gap-6 mt-6">
          <RevenueChart timeframe="24h" />
          <ActivityFeed items={activity} />
        </div>
      </main>
    </div>
  )
}
```

### Pattern 18: Auth Guard with Token Refresh

```typescript
// components/AuthGuard.tsx
import { useEffect } from 'react'
import { useAuth } from '@/store/useAuthStore'
import { useQueryClient } from '@tanstack/react-query'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, hydrate, token } = useAuth()
  const queryClient = useQueryClient()

  // Hydrate auth state on mount (verify stored token)
  useEffect(() => {
    hydrate()
  }, [hydrate])

  // Inject token into API client
  useEffect(() => {
    if (token) {
      api.setAuthToken(token)
    } else {
      api.clearAuthToken()
      queryClient.clear()
    }
  }, [token, queryClient])

  if (!isAuthenticated) return <LoginPage />
  return <>{children}</>
}

// Axios interceptor for automatic token refresh
// lib/api.ts
import axios from 'axios'
import { useAuth } from '@/store/useAuthStore'

const apiClient = axios.create({ baseURL: import.meta.env.VITE_API_URL })

apiClient.interceptors.request.use((config) => {
  const token = useAuth.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired - force logout
      useAuth.getState().logout()
    }
    return Promise.reject(error)
  }
)
```

### Pattern 19: QueryClient Configuration

```typescript
// lib/query-client.ts
import { QueryClient } from '@tanstack/react-query'

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,      // 5 min default freshness
        gcTime: 30 * 60 * 1000,         // 30 min garbage collection
        retry: 2,                        // Retry failed requests twice
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30_000),
        refetchOnWindowFocus: true,      // Refetch when user returns to tab
        refetchOnReconnect: true,        // Refetch after network reconnect
        networkMode: 'online',           // Only fetch when online
      },
      mutations: {
        retry: 1,
        networkMode: 'online',
      },
    },
  })
}

// App.tsx
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { createQueryClient } from '@/lib/query-client'

const queryClient = createQueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  )
}
```

### Pattern 20: Complete Store Composition Example

```typescript
// Demonstrating cross-store + React Query integration in a trading app

// store/useSidebarStore.ts (AegisBot pattern)
export const useSidebarStore = create<SidebarState>()(
  devtools(
    (set) => ({
      isOpen: true,
      activeSection: 'dashboard',
      toggle: () => set((s) => ({ isOpen: !s.isOpen }), false, 'sidebar/toggle'),
      setActiveSection: (section) => set({ activeSection: section }, false, 'sidebar/setActiveSection'),
    }),
    { name: 'sidebar-store' }
  )
)

// hooks/useTrades.ts - Server state via React Query
export function useTrades(filters: TradeFilters) {
  return useQuery({
    queryKey: queryKeys.trades.list(filters),
    queryFn: () => api.trades.list(filters),
    staleTime: 10 * 1000,
    refetchInterval: 15_000, // Refresh every 15s for trading data
  })
}

// pages/TradesPage.tsx - Combining everything
export function TradesPage() {
  // Client state from Zustand
  const sidebarOpen = useSidebarStore((s) => s.isOpen)
  const pushNotification = useNotificationStore((s) => s.push)

  // Server state from React Query
  const { data: trades, isLoading, error } = useTrades({ status: 'open' })

  // Table state from TanStack Table
  const [sorting, setSorting] = useState<SortingState>([])
  const table = useReactTable({
    columns: tradeColumns,
    data: trades ?? [],
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  // Mutation
  const closeTrade = useCloseTrade()

  const handleClose = (tradeId: string) => {
    closeTrade.mutate(tradeId, {
      onSuccess: () => {
        pushNotification({
          type: 'trade',
          title: 'Position Closed',
          message: `Trade #${tradeId} has been closed`,
        })
      },
    })
  }

  return (
    <div className={cn('transition-all', sidebarOpen && 'ml-[280px]')}>
      <TradeTable table={table} onClose={handleClose} isLoading={isLoading} />
    </div>
  )
}
```

---

## Best Practices

### Do's

- **Separate server state from client state** - React Query for API data, Zustand for UI state
- **Use query key factories** - Hierarchical keys enable granular invalidation
- **Use selective subscriptions** - `useStore((s) => s.specificField)` prevents unnecessary re-renders
- **Configure staleTime explicitly** - Different data needs different freshness windows
- **Use partialize in persist** - Only store what needs to survive a page reload
- **Name devtools actions** - `set(state, false, 'store/actionName')` makes debugging easier
- **Use placeholderData for pagination** - `(prev) => prev` keeps old data visible during refetch
- **Cancel queries before optimistic updates** - Prevents race conditions
- **Always invalidate in onSettled** - Ensures UI syncs with server after mutations

### Don'ts

- **Don't store API data in Zustand** - Use React Query; it handles caching, refetching, and deduplication
- **Don't store derived data** - Compute it (e.g., `total` from `items`, `unreadCount` from `notifications`)
- **Don't use a single monolithic store** - Split into domain stores or use slices
- **Don't forget gcTime** - Without it, unmounted query data is garbage collected immediately
- **Don't skip the enabled option** - Prevent unnecessary queries when dependencies are missing
- **Don't mutate cache directly** - Use `setQueryData` for optimistic updates, `invalidateQueries` for refresh
- **Don't mix persist + non-persist in one store without partialize** - You will serialize functions and get warnings

## Resources

- [Zustand Documentation](https://zustand.docs.pmnd.rs/)
- [Zustand GitHub](https://github.com/pmndrs/zustand)
- [TanStack Query v5 Documentation](https://tanstack.com/query/latest)
- [TanStack Table v8 Documentation](https://tanstack.com/table/latest)
- [TanStack Virtual Documentation](https://tanstack.com/virtual/latest)
